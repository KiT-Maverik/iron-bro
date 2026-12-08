import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import {
    calculateSignalScores,
    calculateConsensusScore,
    substantiveReviewVerdicts,
    positiveReviewVerdicts,
    scoreReportedCheck,
    SIGNAL_SCORING_POINTS,
    SIGNAL_SCORING_LOCK_NAMESPACE,
    SIGNAL_SCORING_LOCK_KEY,
} from '@iron-bro/db/safe';
import {
    ReviewChecks_Table,
    SignalSetMembers_Table,
    SignalSets_Table,
    SignalStatistics_Table,
    Signals_Table,
    signalSetScoreAverages,
} from '@iron-bro/db/restricted';
import type { db } from '../../lib/postgres.js';
import type { ReportedCheck } from './report-statistics.js';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type ScoringLocks = { signalIds: string[]; setIds: string[] };

const scoreDelta = (check: ReportedCheck) => scoreReportedCheck(check);

/**
 * Acquire locks in deterministic order, set rows first, then signal rows.
 * Shared sets serialize updates from independent reports to different members.
 * Must be called before the per-signal statistics UPSERT.
 */
export async function lockReportedScoreRows(tx: Tx, checks: ReadonlyArray<ReportedCheck>): Promise<ScoringLocks> {
    const signalIds = [
        ...new Set(checks.filter((check) => scoreDelta(check).evaluated > 0).map((check) => check.signalId)),
    ].sort();
    if (!signalIds.length) return { signalIds: [], setIds: [] };

    const memberships = await tx
        .select({ setId: SignalSetMembers_Table.setId })
        .from(SignalSetMembers_Table)
        .where(inArray(SignalSetMembers_Table.signalId, signalIds));
    const setIds = [...new Set(memberships.map((entry) => entry.setId))].sort();
    if (setIds.length)
        await tx
            .select({ id: SignalSets_Table.id })
            .from(SignalSets_Table)
            .where(inArray(SignalSets_Table.id, setIds))
            .orderBy(asc(SignalSets_Table.id))
            .for('update');
    await tx
        .select({ id: Signals_Table.id })
        .from(Signals_Table)
        .where(inArray(Signals_Table.id, signalIds))
        .orderBy(asc(Signals_Table.id))
        .for('update');
    return { signalIds, setIds };
}

/** Apply only the first accepted report, after updating signal_statistics in the SAME transaction. */
export async function updateReportedScores(
    tx: Tx,
    checks: ReadonlyArray<ReportedCheck>,
    locks: ScoringLocks,
): Promise<void> {
    if (!locks.signalIds.length) return;
    const deltas = new Map<string, number>();
    for (const check of checks) {
        const score = scoreDelta(check);
        if (!score.evaluated) continue;
        deltas.set(check.signalId, (deltas.get(check.signalId) ?? 0) + score.weight);
    }

    const counts = await tx
        .select({
            signalId: SignalStatistics_Table.signalId,
            count: SignalStatistics_Table.count,
        })
        .from(SignalStatistics_Table)
        .where(
            and(
                inArray(SignalStatistics_Table.signalId, locks.signalIds),
                eq(SignalStatistics_Table.parameter, 'checkStatus'),
                inArray(SignalStatistics_Table.value, ['checked', 'skipped']),
            ),
        );
    const evaluated = new Map<string, number>();
    for (const row of counts) evaluated.set(row.signalId, (evaluated.get(row.signalId) ?? 0) + row.count);
    // Use the canonical immutable check rows, not public/redacted bucket counts.
    // This runs under the shared scoring and Signal row locks used by other scores.
    const comparisons = await tx
        .select({
            signalId: ReviewChecks_Table.signalId,
            comparable: sql<number>`COUNT(*)::integer`.mapWith(Number),
            matched:
                sql<number>`COUNT(*) FILTER (WHERE ${ReviewChecks_Table.agentSuggestedVerdict} = ${ReviewChecks_Table.userVerdict})::integer`.mapWith(
                    Number,
                ),
        })
        .from(ReviewChecks_Table)
        .where(
            and(
                inArray(ReviewChecks_Table.signalId, locks.signalIds),
                eq(ReviewChecks_Table.checkStatus, 'checked'),
                eq(ReviewChecks_Table.finding, 'suspected'),
                inArray(ReviewChecks_Table.agentSuggestedVerdict, [...positiveReviewVerdicts]),
                inArray(ReviewChecks_Table.userVerdict, [...substantiveReviewVerdicts]),
            ),
        )
        .groupBy(ReviewChecks_Table.signalId);
    const consensus = new Map(
        comparisons.map((row) => [row.signalId, calculateConsensusScore(row.matched, row.comparable)]),
    );
    const before = await tx
        .select({ id: Signals_Table.id, weight: Signals_Table.weight })
        .from(Signals_Table)
        .where(inArray(Signals_Table.id, locks.signalIds));
    for (const signal of before) {
        const weight = signal.weight + (deltas.get(signal.id) ?? 0);
        const scores = calculateSignalScores(weight, evaluated.get(signal.id) ?? 0);
        await tx
            .update(Signals_Table)
            .set({
                ...scores,
                consensusScore: consensus.get(signal.id) ?? null,
                updatedAt: sql`${Signals_Table.updatedAt}`,
            })
            .where(eq(Signals_Table.id, signal.id));
    }

    if (locks.setIds.length)
        await tx
            .update(SignalSets_Table)
            .set(signalSetScoreAverages())
            .where(inArray(SignalSets_Table.id, locks.setIds));
}

/** Recompute all persisted scores from canonical reported checks and current set membership.
 * Invoke after installing the scoring columns on existing databases, or for recovery.
 * SHARE locks prevent concurrent report/member writes from creating stale snapshots.
 */
export async function rebuildSignalScores(database: typeof db): Promise<void> {
    await database.transaction(async (tx) => {
        // Match the importer/report lock order BEFORE acquiring table-level locks.
        await tx.execute(
            sql`SELECT pg_advisory_xact_lock(${SIGNAL_SCORING_LOCK_NAMESPACE}, ${SIGNAL_SCORING_LOCK_KEY})`,
        );
        await tx.execute(sql`LOCK TABLE review_checks, signal_set_members IN SHARE MODE`);
        const weight = sql<number>`CASE
            WHEN ${ReviewChecks_Table.checkStatus} = 'skipped' THEN ${SIGNAL_SCORING_POINTS.skipped}
            WHEN ${ReviewChecks_Table.checkStatus} <> 'checked' THEN 0
            WHEN ${ReviewChecks_Table.userVerdict} = 'false-positive' THEN ${SIGNAL_SCORING_POINTS.falsePositive}
            WHEN ${ReviewChecks_Table.userVerdict} = 'irrelevant' THEN ${SIGNAL_SCORING_POINTS.irrelevant}
            WHEN ${ReviewChecks_Table.userVerdict} = 'trivial' THEN ${SIGNAL_SCORING_POINTS.trivial}
            WHEN ${ReviewChecks_Table.userVerdict} = 'not-worth-fixing' THEN ${SIGNAL_SCORING_POINTS.notWorthFixing}
            WHEN ${ReviewChecks_Table.userVerdict} = 'confirmed' AND ${ReviewChecks_Table.fixStatus} = 'fixed'
                THEN ${SIGNAL_SCORING_POINTS.fixed}
            WHEN ${ReviewChecks_Table.userVerdict} = 'confirmed' AND ${ReviewChecks_Table.fixStatus} = 'wont-fix'
                THEN ${SIGNAL_SCORING_POINTS.legacyWontFix}
            WHEN ${ReviewChecks_Table.userVerdict} = 'confirmed' THEN ${SIGNAL_SCORING_POINTS.legacyConfirmed}
            WHEN ${ReviewChecks_Table.userVerdict} IN ('fix-now','put-in-backlog','too-expensive-to-fix')
                AND ${ReviewChecks_Table.fixStatus} = 'fixed' THEN ${SIGNAL_SCORING_POINTS.fixed}
            WHEN ${ReviewChecks_Table.userVerdict} IN ('fix-now','put-in-backlog','too-expensive-to-fix')
                THEN ${SIGNAL_SCORING_POINTS.accepted}
            ELSE 0 END`;
        const totals = await tx
            .select({
                signalId: ReviewChecks_Table.signalId,
                weight: sql<number>`COALESCE(SUM(${weight}), 0)::integer`.mapWith(Number),
                evaluated:
                    sql<number>`COUNT(*) FILTER (WHERE ${ReviewChecks_Table.checkStatus} IN ('checked','skipped'))::integer`.mapWith(
                        Number,
                    ),
            })
            .from(ReviewChecks_Table)
            .groupBy(ReviewChecks_Table.signalId);
        const comparisonRows = await tx
            .select({
                signalId: ReviewChecks_Table.signalId,
                comparable: sql<number>`COUNT(*)::integer`.mapWith(Number),
                matched:
                    sql<number>`COUNT(*) FILTER (WHERE ${ReviewChecks_Table.agentSuggestedVerdict} = ${ReviewChecks_Table.userVerdict})::integer`.mapWith(
                        Number,
                    ),
            })
            .from(ReviewChecks_Table)
            .where(
                and(
                    eq(ReviewChecks_Table.checkStatus, 'checked'),
                    eq(ReviewChecks_Table.finding, 'suspected'),
                    inArray(ReviewChecks_Table.agentSuggestedVerdict, [...positiveReviewVerdicts]),
                    inArray(ReviewChecks_Table.userVerdict, [...substantiveReviewVerdicts]),
                ),
            )
            .groupBy(ReviewChecks_Table.signalId);
        const comparisonScores = new Map(
            comparisonRows.map((row) => [row.signalId, calculateConsensusScore(row.matched, row.comparable)]),
        );
        await tx.update(Signals_Table).set({
            weight: 0,
            rating: 0,
            performanceScore: 0,
            consensusScore: null,
            updatedAt: sql`${Signals_Table.updatedAt}`,
        });
        for (const row of totals) {
            const scores = calculateSignalScores(row.weight, row.evaluated);
            await tx
                .update(Signals_Table)
                .set({
                    ...scores,
                    consensusScore: comparisonScores.get(row.signalId) ?? null,
                    updatedAt: sql`${Signals_Table.updatedAt}`,
                })
                .where(eq(Signals_Table.id, row.signalId));
        }
        await tx.update(SignalSets_Table).set(signalSetScoreAverages());
    });
}
