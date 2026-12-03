import { and, eq } from 'drizzle-orm';
import { createHash } from 'node:crypto';
import { ReviewChecks_Table, ReviewSessions_Table, SignalDeliveries_Table } from '@iron-bro/db/restricted';
import { GetReviewSession_Output_Schema } from '@iron-bro/contracts/mcp';
import type { GetReviewSession_Input, CompleteReviewSession_Input } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';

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
        humanConfirmed: checks.filter((check) => check.checkStatus === 'checked' && check.userVerdict === 'confirmed')
            .length,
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
async function loadMetrics(executor: Parameters<Parameters<typeof db.transaction>[0]>[0], reviewSessionId: string) {
    const deliveries = await executor
        .select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId));
    const checks = await executor
        .select({
            signalId: ReviewChecks_Table.signalId,
            checkStatus: ReviewChecks_Table.checkStatus,
            finding: ReviewChecks_Table.finding,
            userVerdict: ReviewChecks_Table.userVerdict,
        })
        .from(ReviewChecks_Table)
        .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId));
    return calculateReviewMetrics(checks, deliveries.length);
}
export async function getReviewSession(input: GetReviewSession_Input, userId: string) {
    const [row] = await db
        .select()
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.id, input.reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
        .limit(1);
    if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
    const metrics: Metrics =
        row.status === 'completed' && row.resultsSnapshot
            ? (row.resultsSnapshot as Metrics)
            : await db.transaction(async (tx) => loadMetrics(tx, row.id));
    return GetReviewSession_Output_Schema.parse({ review: summary(row, metrics) });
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

export async function completeReviewSession(input: CompleteReviewSession_Input, userId: string) {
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
            return GetReviewSession_Output_Schema.parse({ review: summary(row, row.resultsSnapshot as Metrics) });
        }
        await requireNoPendingFreeDelivery(tx, row.id);
        const metrics = await loadMetrics(tx, row.id);
        const [finished] = await tx
            .update(ReviewSessions_Table)
            .set({
                status: 'completed',
                completedAt: new Date(),
                resultsSnapshot: metrics,
            })
            .where(eq(ReviewSessions_Table.id, row.id))
            .returning();
        if (!finished) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Review could not be completed');
        return GetReviewSession_Output_Schema.parse({ review: summary(finished, metrics) });
    });
}

/**
 * Capability-only public report projection: no identity, private set, profile,
 * repository metadata or raw notes; unpublished/private sessions always 404.
 */
export async function getPublicReviewSummary(token: string) {
    if (!/^[a-f0-9]{64}$/.test(token)) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Report not found');
    const digest = createHash('sha256').update(token).digest('hex');
    const [row] = await db
        .select()
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.shareTokenHash, digest), eq(ReviewSessions_Table.visibility, 'unlisted')))
        .limit(1);
    if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Report not found');
    const metrics: Metrics =
        row.status === 'completed' && row.resultsSnapshot
            ? (row.resultsSnapshot as Metrics)
            : await db.transaction(async (tx) => loadMetrics(tx, row.id));
    return {
        status: row.status,
        createdAt: row.createdAt.toISOString(),
        completedAt: row.completedAt?.toISOString() ?? null,
        ...metrics,
    };
}
