import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import {
    calculateSignalScores,
    calculateConcordance,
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
    const pairedBuckets = await tx
        .select({
            signalId: SignalStatistics_Table.signalId,
            value: SignalStatistics_Table.value,
            count: SignalStatistics_Table.count,
        })
        .from(SignalStatistics_Table)
        .where(
            and(
                inArray(SignalStatistics_Table.signalId, locks.signalIds),
                eq(SignalStatistics_Table.parameter, 'verdictAgreement'),
            ),
        );
    const paired = new Map<string, { agreed: number; total: number }>();
    for (const row of pairedBuckets) {
        const current = paired.get(row.signalId) ?? { agreed: 0, total: 0 };
        current.total += row.count;
        if (row.value === 'agree') current.agreed += row.count;
        paired.set(row.signalId, current);
    }
    const evaluated = new Map<string, number>();
    for (const row of counts) evaluated.set(row.signalId, (evaluated.get(row.signalId) ?? 0) + row.count);
    const before = await tx
        .select({ id: Signals_Table.id, weight: Signals_Table.weight })
        .from(Signals_Table)
        .where(inArray(Signals_Table.id, locks.signalIds));
    for (const signal of before) {
        const weight = signal.weight + (deltas.get(signal.id) ?? 0);
        const scores = calculateSignalScores(weight, evaluated.get(signal.id) ?? 0);
        const counts = paired.get(signal.id) ?? { agreed: 0, total: 0 };
        const concordance = calculateConcordance(counts.agreed, counts.total);
        await tx
            .update(Signals_Table)
            .set({ ...scores, concordance, updatedAt: sql`${Signals_Table.updatedAt}` })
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
            WHEN ${ReviewChecks_Table.fixStatus} = 'fixed' THEN ${SIGNAL_SCORING_POINTS.fixed}
            WHEN ${ReviewChecks_Table.fixStatus} = 'wont-fix' THEN ${SIGNAL_SCORING_POINTS.wontFix}
            WHEN ${ReviewChecks_Table.userVerdict} = 'confirmed' THEN ${SIGNAL_SCORING_POINTS.confirmed}
            ELSE 0 END`;
        const totals = await tx
            .select({
                signalId: ReviewChecks_Table.signalId,
                weight: sql<number>`COALESCE(SUM(${weight}), 0)::integer`.mapWith(Number),
                evaluated:
                    sql<number>`COUNT(*) FILTER (WHERE ${ReviewChecks_Table.checkStatus} IN ('checked','skipped'))::integer`.mapWith(
                        Number,
                    ),
                paired: sql<number>`COUNT(*) FILTER (WHERE
                    ${ReviewChecks_Table.checkStatus} = 'checked'
                    AND ${ReviewChecks_Table.finding} = 'suspected'
                    AND ${ReviewChecks_Table.agentProposition} IS NOT NULL
                    AND ${ReviewChecks_Table.userVerdict} IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam')
                )::integer`.mapWith(Number),
                agreed: sql<number>`COUNT(*) FILTER (WHERE
                    ${ReviewChecks_Table.checkStatus} = 'checked'
                    AND ${ReviewChecks_Table.finding} = 'suspected'
                    AND ${ReviewChecks_Table.agentProposition} = ${ReviewChecks_Table.userVerdict}
                )::integer`.mapWith(Number),
            })
            .from(ReviewChecks_Table)
            .groupBy(ReviewChecks_Table.signalId);
        await tx
            .update(Signals_Table)
            .set({
                weight: 0,
                rating: 0,
                performanceScore: 0,
                concordance: null,
                updatedAt: sql`${Signals_Table.updatedAt}`,
            });
        for (const row of totals) {
            const scores = calculateSignalScores(row.weight, row.evaluated);
            const concordance = calculateConcordance(row.agreed, row.paired);
            await tx
                .update(Signals_Table)
                .set({ ...scores, concordance, updatedAt: sql`${Signals_Table.updatedAt}` })
                .where(eq(Signals_Table.id, row.signalId));
        }
        await tx.update(SignalSets_Table).set(signalSetScoreAverages());
    });
}
