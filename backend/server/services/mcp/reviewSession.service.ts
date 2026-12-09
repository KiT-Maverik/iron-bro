import { and, eq } from 'drizzle-orm';
import { positiveReviewVerdicts } from '@iron-bro/db/safe';
import { createHash } from 'node:crypto';
import {
    ReviewAgentAssignments_Table,
    ReviewChecks_Table,
    ReviewSessions_Table,
    ReviewLifecycleIntents_Table,
    SignalDeliveries_Table,
    ReviewSessionStatistics_Table,
} from '@iron-bro/db/restricted';
import type { GetReviewSession_Output } from '@iron-bro/contracts/mcp';
import type { PublicReviewSummary_Output } from '@iron-bro/contracts/api';
import type { GetReviewSession_Input } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import {
    getContributionEntitlementInTransaction,
    applyAcceptedRepeatedCloseContribution,
} from '../contribution/contribution.service.js';
import { decideLifecycleWarning, fingerprint } from './reviewLifecycleIntent.service.js';

type ReviewRecord = typeof ReviewSessions_Table.$inferSelect;
type Metrics = ReturnType<typeof calculateReviewMetrics>;

export function calculateReviewMetrics(
    checks: ReadonlyArray<{
        signalId: string;
        checkStatus: string;
        finding: string | null;
        userVerdict: string | null;
    }>,
    issuedDeliveries: number,
) {
    const count = (status: string) => checks.filter((check) => check.checkStatus === status).length;
    const findingCount = (finding: string) =>
        checks.filter((check) => check.checkStatus === 'checked' && check.finding === finding).length;
    const issuedChecks = checks.length;
    const checked = count('checked');
    const skipped = count('skipped');
    const withheld = count('withheld');
    const pending = count('served');
    const notFound = findingCount('not-found');
    const suspected = findingCount('suspected');
    const denominator = notFound + suspected;
    return {
        issuedDeliveries,
        issuedChecks,
        uniqueSignals: new Set(checks.map((check) => check.signalId)).size,
        checked,
        skipped,
        withheld,
        pending,
        notFound,
        suspected,
        notApplicable: findingCount('not-applicable'),
        acceptedFindings: checks.filter(
            (check) =>
                check.checkStatus === 'checked' &&
                (check.userVerdict === 'confirmed' || positiveReviewVerdicts.some((v) => v === check.userVerdict)),
        ).length,
        coverage: issuedChecks ? checked / issuedChecks : null,
        disclosureCompletion: issuedChecks ? (checked + skipped + withheld) / issuedChecks : null,
        score: denominator ? Math.round((notFound * 10000) / denominator) / 100 : null,
        scoreVersion: 'observed-v1' as const,
        scoreNumerator: notFound,
        scoreDenominator: denominator,
    };
}
function summary(row: ReviewRecord, metrics: Metrics) {
    return {
        reviewSessionId: row.id,
        status: row.status,
        visibility: row.visibility,
        createdAt: row.createdAt.toISOString(),
        completedAt: row.completedAt?.toISOString() ?? null,
        ...metrics,
    };
}
/** Summary reads bounded counters only; history scans are confined to trusted rebuilds. */
async function loadMetrics(
    executor: Parameters<Parameters<typeof db.transaction>[0]>[0],
    reviewSessionId: string,
): Promise<Metrics> {
    const rows = await executor
        .select({
            parameter: ReviewSessionStatistics_Table.parameter,
            value: ReviewSessionStatistics_Table.value,
            count: ReviewSessionStatistics_Table.count,
        })
        .from(ReviewSessionStatistics_Table)
        .where(eq(ReviewSessionStatistics_Table.reviewSessionId, reviewSessionId));
    const bucket = (parameter: string, value: string) =>
        rows.find((row) => row.parameter === parameter && row.value === value)?.count ?? 0;
    const issuedDeliveries = bucket('delivery', 'issued');
    const uniqueSignals = bucket('uniqueSignals', 'issued');
    const pending = bucket('checkStatus', 'served');
    const checked = bucket('checkStatus', 'checked');
    const skipped = bucket('checkStatus', 'skipped');
    const withheld = bucket('checkStatus', 'withheld');
    const issuedChecks = pending + checked + skipped + withheld;
    const notFound = bucket('finding', 'not-found');
    const suspected = bucket('finding', 'suspected');
    const denominator = notFound + suspected;
    return {
        issuedDeliveries,
        issuedChecks,
        uniqueSignals,
        checked,
        skipped,
        withheld,
        pending,
        notFound,
        suspected,
        notApplicable: bucket('finding', 'not-applicable'),
        acceptedFindings: positiveReviewVerdicts.reduce(
            (sum, verdict) => sum + bucket('userVerdict', verdict),
            bucket('userVerdict', 'confirmed'),
        ),
        coverage: issuedChecks ? checked / issuedChecks : null,
        disclosureCompletion: issuedChecks ? (checked + skipped + withheld) / issuedChecks : null,
        score: denominator ? Math.round((notFound * 10000) / denominator) / 100 : null,
        scoreVersion: 'observed-v1' as const,
        scoreNumerator: notFound,
        scoreDenominator: denominator,
    };
}

/**
 * Called only while holding the logical review row FOR UPDATE, after the
 * last report or issuance transition. Snapshot positions (not check counts)
 * determine exhaustion; only actually issued deliveries create report debt.
 * Never turn early-cancelled reviews into completed/certifiable reviews.
 */
export async function autoCompleteFrozenReview(
    tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
    reviewSessionId: string,
): Promise<boolean> {
    const [session] = await tx
        .select()
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, reviewSessionId))
        .limit(1);
    if (!session || session.status !== 'open' || (!session.selectionSnapshot && !session.isSyntheticLegacy))
        return false;
    const assignments = await tx
        .select({
            nextPosition: ReviewAgentAssignments_Table.nextPosition,
            endPosition: ReviewAgentAssignments_Table.endPosition,
        })
        .from(ReviewAgentAssignments_Table)
        .where(eq(ReviewAgentAssignments_Table.reviewSessionId, reviewSessionId));
    // Synthetic standalone reviews have no frozen positions and finish as soon
    // as their one historical delivery is reported. Old multi-batch unfrozen
    // logical reviews must remain open, so do not infer this from NULL snapshot.
    const exhausted =
        session.isSyntheticLegacy ||
        (assignments.length
            ? assignments.every((a) => a.nextPosition === a.endPosition)
            : session.nextPosition === session.selectionCount);
    if (!exhausted) return false;
    const [outstanding] = await tx
        .select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table)
        .where(
            and(
                eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId),
                eq(SignalDeliveries_Table.isReported, false),
            ),
        )
        .limit(1);
    if (outstanding) return false;
    await tx
        .update(ReviewSessions_Table)
        .set({ status: 'completed', completedAt: new Date() })
        .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.status, 'open')));
    return true;
}

export async function getReviewSession(
    input: GetReviewSession_Input,
    userId: string,
): Promise<GetReviewSession_Output> {
    const [row] = await db
        .select()
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.id, input.reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
        .limit(1);
    if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
    const metrics = await db.transaction(async (tx) => loadMetrics(tx, row.id));
    return { review: summary(row, metrics) } satisfies GetReviewSession_Output;
}
/** A Free delivery must remain reportable until the owner explicitly finishes its disclosure. */
export async function requireNoPendingFreeDelivery(
    executor: Parameters<Parameters<typeof db.transaction>[0]>[0],
    reviewSessionId: string,
) {
    const [pending] = await executor
        .select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table)
        .where(
            and(
                eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId),
                eq(SignalDeliveries_Table.isPremium, false),
                eq(SignalDeliveries_Table.isReported, false),
            ),
        )
        .limit(1);
    if (pending)
        throw new McpHttpError(
            409,
            'REPORT_REQUIRED',
            'Report the pending Free signal delivery before completing or cancelling this review',
        );
}

export async function completeReviewSession(
    input: { reviewSessionId: string },
    userId: string,
): Promise<GetReviewSession_Output> {
    return db.transaction(async (tx) => {
        const [row] = await tx
            .select()
            .from(ReviewSessions_Table)
            .where(and(eq(ReviewSessions_Table.id, input.reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
            .for('update')
            .limit(1);
        if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
        if (row.status === 'cancelled')
            throw new McpHttpError(409, 'INVALID_REVIEW_TRANSITION', 'Cancelled reviews cannot be completed');
        if (row.status === 'completed') {
            return { review: summary(row, await loadMetrics(tx, row.id)) } satisfies GetReviewSession_Output;
        }
        const assignments = await tx
            .select({
                id: ReviewAgentAssignments_Table.id,
                endPosition: ReviewAgentAssignments_Table.endPosition,
                nextPosition: ReviewAgentAssignments_Table.nextPosition,
            })
            .from(ReviewAgentAssignments_Table)
            .where(eq(ReviewAgentAssignments_Table.reviewSessionId, row.id));
        if (!assignments.length && row.selectionSnapshot && row.nextPosition !== row.selectionCount)
            throw new McpHttpError(409, 'REVIEW_NOT_EXHAUSTED', 'Not all frozen signals have been issued');
        if (assignments.length) {
            if (assignments.some((assignment) => assignment.nextPosition !== assignment.endPosition))
                throw new McpHttpError(
                    409,
                    'ASSIGNMENTS_INCOMPLETE',
                    'Every assignment must issue all its frozen signals',
                );
        }
        // This is a certification boundary, unlike deliberate early cancellation:
        // ALL issued deliveries must be fully reported (including the six context
        // facets) in Premium, Free, sequential, distributed and legacy sessions.
        const [outstanding] = await tx
            .select({ id: SignalDeliveries_Table.id })
            .from(SignalDeliveries_Table)
            .where(
                and(eq(SignalDeliveries_Table.reviewSessionId, row.id), eq(SignalDeliveries_Table.isReported, false)),
            )
            .limit(1);
        if (outstanding)
            throw new McpHttpError(
                409,
                'REPORT_REQUIRED',
                'Every issued delivery must be fully reported before this review can be completed',
                { requestId: outstanding.id },
            );
        const metrics = await loadMetrics(tx, row.id);
        const [finished] = await tx
            .update(ReviewSessions_Table)
            .set({
                status: 'completed',
                completedAt: new Date(),
            })
            .where(eq(ReviewSessions_Table.id, row.id))
            .returning();
        if (!finished) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Review could not be completed');
        return { review: summary(finished, metrics) } satisfies GetReviewSession_Output;
    });
}

/**
 * Intent-scoped, owner-authorized early close. The first deliberate attempt
 * with issued unreported work only records a WARNING. A different UUID intent
 * against the same pending scope closes as cancelled with one 24h restriction.
 * No synthetic skipped/withheld outcomes and no score certification.
 *
 * Child G owns MCP naming and wire schemas. The only ordinary inputs are
 * the review selector and the transport/retry UUID, never a confirmation flag.
 */
export async function closeReviewSession(
    reviewSessionId: string,
    userId: string,
    idempotencyKey: string,
): Promise<GetReviewSession_Output> {
    // Read-only replay before the session-state check: a transport retry of
    // the first warning cannot be treated as consent, even after later closure.
    const [replay] = await db
        .select()
        .from(ReviewLifecycleIntents_Table)
        .where(
            and(
                eq(ReviewLifecycleIntents_Table.userId, userId),
                eq(ReviewLifecycleIntents_Table.idempotencyKey, idempotencyKey),
            ),
        )
        .limit(1);
    if (replay) {
        if (
            replay.kind !== 'early-close' ||
            replay.reviewSessionId !== reviewSessionId ||
            replay.payloadFingerprint !== fingerprint({ reviewSessionId })
        )
            throw new McpHttpError(
                409,
                'IDEMPOTENCY_KEY_REUSED',
                'The idempotencyKey belongs to another lifecycle intent',
            );
        if (replay.state === 'warned')
            throw new McpHttpError(
                409,
                'CLOSE_WARNING',
                'Transport replay of the original warning, NOT human consent to close early. Report outstanding issued checks or use a NEW intentional close request after asking the owner.',
                { reviewSessionId, pendingDeliveries: replay.affectedCount },
            );
    }
    const result = await db.transaction(
        async (tx) => {
            // Lock owner BEFORE review/session to keep C policy lock ordering stable.
            await getContributionEntitlementInTransaction(tx, userId);
            const [row] = await tx
                .select()
                .from(ReviewSessions_Table)
                .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
                .for('update')
                .limit(1);
            if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
            if (row.status !== 'open') return { review: summary(row, await loadMetrics(tx, row.id)) };
            const incomplete = await tx
                .select({
                    requestId: SignalDeliveries_Table.id,
                })
                .from(SignalDeliveries_Table)
                .where(
                    and(
                        eq(SignalDeliveries_Table.reviewSessionId, row.id),
                        eq(SignalDeliveries_Table.isReported, false),
                    ),
                );
            if (!incomplete.length) {
                // A clean EARLY close with unissued frozen positions is not a
                // completed-review certification. All delivered reports remain valid.
                const assignments = await tx
                    .select({
                        nextPosition: ReviewAgentAssignments_Table.nextPosition,
                        endPosition: ReviewAgentAssignments_Table.endPosition,
                    })
                    .from(ReviewAgentAssignments_Table)
                    .where(eq(ReviewAgentAssignments_Table.reviewSessionId, row.id));
                const exhausted = row.selectionSnapshot
                    ? assignments.length
                        ? assignments.every((a) => a.nextPosition === a.endPosition)
                        : row.nextPosition === row.selectionCount
                    : true;
                const [closed] = await tx
                    .update(ReviewSessions_Table)
                    .set({
                        status: exhausted ? 'completed' : 'cancelled',
                        completedAt: exhausted ? new Date() : null,
                    })
                    .where(eq(ReviewSessions_Table.id, row.id))
                    .returning();
                return { review: summary(closed!, await loadMetrics(tx, row.id)) };
            }
            const requestIds = incomplete.map((d) => d.requestId).sort();
            const pending = await tx
                .select({
                    requestId: SignalDeliveries_Table.id,
                    signalId: ReviewChecks_Table.signalId,
                })
                .from(ReviewChecks_Table)
                .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
                .where(
                    and(
                        eq(SignalDeliveries_Table.reviewSessionId, row.id),
                        eq(ReviewChecks_Table.checkStatus, 'served'),
                    ),
                );
            const signalIds = [...new Set(pending.map((p) => p.signalId))].sort();
            const scopeFingerprint = fingerprint({ requestIds, signalIds });
            const decision = await decideLifecycleWarning(tx, {
                userId,
                idempotencyKey,
                reviewSessionId: row.id,
                kind: 'early-close',
                payloadFingerprint: fingerprint({ reviewSessionId: row.id }),
                scopeFingerprint,
                affectedCount: incomplete.length,
            });
            if (decision === 'warn' || decision === 'replay-warning') {
                return {
                    warning: {
                        reviewSessionId: row.id,
                        pendingDeliveries: requestIds,
                        signalIds,
                        pendingChecks: pending.length,
                    },
                };
            }
            if (decision === 'accept') {
                const acceptedAt = new Date();
                await applyAcceptedRepeatedCloseContribution(tx, userId, acceptedAt);
            }
            const [closed] = await tx
                .update(ReviewSessions_Table)
                .set({
                    status: 'cancelled',
                    completedAt: null,
                })
                .where(eq(ReviewSessions_Table.id, row.id))
                .returning();
            return { review: summary(closed!, await loadMetrics(tx, row.id)) };
        },
        { isolationLevel: 'read committed' },
    );
    if ('warning' in result) {
        throw new McpHttpError(
            409,
            'CLOSE_WARNING',
            "Don't do it, bro. Reporting outstanding issued checks avoids a 24-hour loss of The High Ground. Ask your meatbag before repeating close_review with a NEW intent key; no forceClose flag.",
            result.warning,
        );
    }
    return result as GetReviewSession_Output;
}

/**
 * Capability-only public report projection: no identity, private set, profile,
 * repository metadata or raw notes; unpublished/private sessions always 404.
 */
export async function getPublicReviewSummary(token: string): Promise<PublicReviewSummary_Output> {
    if (!/^[a-f0-9]{64}$/.test(token)) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Report not found');
    const digest = createHash('sha256').update(token).digest('hex');
    const [row] = await db
        .select()
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.shareTokenHash, digest), eq(ReviewSessions_Table.visibility, 'unlisted')))
        .limit(1);
    if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Report not found');
    const metrics = await db.transaction(async (tx) => loadMetrics(tx, row.id));
    return {
        status: row.status,
        createdAt: row.createdAt.toISOString(),
        completedAt: row.completedAt?.toISOString() ?? null,
        ...metrics,
    } satisfies PublicReviewSummary_Output;
}
