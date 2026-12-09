import { and, asc, count, eq, sql } from 'drizzle-orm';
import {
    ReviewChecks_Table,
    ReviewSessions_Table,
    SignalDeliveries_Table,
    SignalRevisions_Table,
} from '@iron-bro/db/restricted';
import {
    REVIEW_EXPORT_MAX_BYTES,
    REVIEW_EXPORT_MAX_CHECKS,
    validatePortableReview,
    type ReviewExportV1,
    type ReviewResultCheck,
} from '@iron-bro/contracts/api';
import type { GetReviewSessionResults_Output } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { getReviewSession } from './reviewSession.service.js';

/**
 * This projection is purposefully per CHECK and per ISSUED revision.
 * It never accesses report bodies, project facets, owner account, share links or
 * the mutable live Signals_Table. Nothing here writes a delivery or any statistics.
 */
async function requireClosedReviewOwner(reviewSessionId: string, userId: string) {
    const [owned] = await db
        .select({ id: ReviewSessions_Table.id, status: ReviewSessions_Table.status })
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
        .limit(1);
    if (!owned) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
    if (owned.status === 'open')
        throw new McpHttpError(
            409,
            'REVIEW_NOT_CLOSED',
            'Results are available only after completion or cancellation. Finish reports or follow close_review; do not bypass the close warning.',
        );
}

/** SQL-side stable ordinal and LIMIT/OFFSET. Never materialize an entire review for MCP pages. */
async function readOrderedReviewChecks(reviewSessionId: string, limit: number, offset: number) {
    return db
        .select({
            deliveryOrdinal:
                sql<number>`dense_rank() over (order by ${SignalDeliveries_Table.createdAt}, ${SignalDeliveries_Table.id}) - 1`.mapWith(
                    Number,
                ),
            signalId: ReviewChecks_Table.signalId,
            signalRevisionId: ReviewChecks_Table.signalRevisionId,
            revisionNumber: SignalRevisions_Table.revisionNumber,
            checkStatus: ReviewChecks_Table.checkStatus,
            finding: ReviewChecks_Table.finding,
            userVerdict: ReviewChecks_Table.userVerdict,
            agentSuggestedVerdict: ReviewChecks_Table.agentSuggestedVerdict,
            fixStatus: ReviewChecks_Table.fixStatus,
            humanValidation: ReviewChecks_Table.humanValidation,
            signalFeedback: ReviewChecks_Table.signalFeedback,
            servedAt: ReviewChecks_Table.servedAt,
            checkedAt: ReviewChecks_Table.checkedAt,
            reportedAt: ReviewChecks_Table.reportedAt,
        })
        .from(ReviewChecks_Table)
        .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .leftJoin(
            SignalRevisions_Table,
            and(
                eq(ReviewChecks_Table.signalRevisionId, SignalRevisions_Table.id),
                eq(ReviewChecks_Table.signalId, SignalRevisions_Table.signalId),
            ),
        )
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId))
        .orderBy(
            asc(SignalDeliveries_Table.createdAt),
            asc(SignalDeliveries_Table.id),
            asc(ReviewChecks_Table.servedAt),
            asc(ReviewChecks_Table.id),
        )
        .limit(limit)
        .offset(offset);
}

function toPortableCheck(row: Awaited<ReturnType<typeof readOrderedReviewChecks>>[number]): ReviewResultCheck {
    if (row.signalRevisionId && row.revisionNumber === null)
        throw new McpHttpError(
            409,
            'ISSUED_REVISION_UNAVAILABLE',
            'A persisted issued revision could not be resolved. Do not substitute the current signal; contact support.',
        );
    return {
        signalId: row.signalId,
        signalRevisionId: row.signalRevisionId,
        signalRevisionNumber: row.revisionNumber,
        deliveryOrdinal: row.deliveryOrdinal,
        checkStatus: row.checkStatus,
        finding: row.finding,
        userVerdict: row.userVerdict,
        agentSuggestedVerdict: row.agentSuggestedVerdict,
        fixStatus: row.fixStatus,
        humanValidation: row.humanValidation,
        signalFeedback: row.signalFeedback,
        servedAt: row.servedAt.toISOString(),
        checkedAt: row.checkedAt?.toISOString() ?? null,
        reportedAt: row.reportedAt?.toISOString() ?? null,
        analyticsDate: row.reportedAt?.toISOString().slice(0, 10) ?? null,
    };
}

export async function loadClosedReviewResults(reviewSessionId: string, userId: string) {
    await requireClosedReviewOwner(reviewSessionId, userId);
    // Export v1 intentionally remains a *complete*, bounded snapshot.
    // The paginated MCP endpoint below does NOT inherit this limit.
    const rows = await readOrderedReviewChecks(reviewSessionId, REVIEW_EXPORT_MAX_CHECKS + 1, 0);
    if (rows.length > REVIEW_EXPORT_MAX_CHECKS)
        throw new McpHttpError(
            413,
            'REVIEW_TOO_LARGE',
            'This review exceeds the bounded offline format. Narrow the export size or use a future paginated format.',
        );
    const checks: ReviewResultCheck[] = rows.map(toPortableCheck);
    const { review } = await getReviewSession({ reviewSessionId }, userId);
    if (review.status === 'open')
        throw new McpHttpError(
            409,
            'REVIEW_NOT_CLOSED',
            'Review changed state; finish the existing close protocol before requesting results.',
        );
    let result: ReviewExportV1;
    try {
        result = validatePortableReview({
            format: 'ironbro.review',
            version: 1,
            generatedAt: new Date().toISOString(),
            scorePolicyVersion: 'observed-v1',
            review: { ...review, status: review.status },
            checks,
        });
    } catch {
        // A mismatch is not a reason to fabricate or hide pending/withheld outcomes.
        throw new McpHttpError(
            409,
            'REVIEW_STATISTICS_MISMATCH',
            'Historical review totals cannot be reproduced from the persisted checks. Reconciliation is required before export.',
        );
    }
    return result;
}

export async function getReviewSessionResults(
    input: { reviewSessionId: string; page: number; pageSize: number },
    userId: string,
): Promise<GetReviewSessionResults_Output> {
    await requireClosedReviewOwner(input.reviewSessionId, userId);
    // Count is a single database aggregate, not a fetched array of all checks.
    const [totals] = await db
        .select({ total: count() })
        .from(ReviewChecks_Table)
        .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.reviewSessionId, input.reviewSessionId));
    const total = totals?.total ?? 0;
    const offset = (input.page - 1) * input.pageSize;
    const [rows, summary] = await Promise.all([
        readOrderedReviewChecks(input.reviewSessionId, input.pageSize, offset),
        getReviewSession({ reviewSessionId: input.reviewSessionId }, userId),
    ]);
    if (summary.review.status === 'open')
        throw new McpHttpError(
            409,
            'REVIEW_NOT_CLOSED',
            'Review changed state; follow close_review before requesting results.',
        );
    return {
        review: { ...summary.review, status: summary.review.status },
        page: input.page,
        pageSize: input.pageSize,
        total,
        hasNextPage: offset + rows.length < total,
        checks: rows.map(toPortableCheck),
    };
}

/** Bound output before allocating an HTTP download; no data persists server-side. */
export async function exportClosedReviewJson(reviewSessionId: string, userId: string): Promise<string> {
    const json = JSON.stringify(await loadClosedReviewResults(reviewSessionId, userId));
    if (Buffer.byteLength(json, 'utf8') > REVIEW_EXPORT_MAX_BYTES)
        throw new McpHttpError(
            413,
            'REVIEW_EXPORT_TOO_LARGE',
            'Review JSON is larger than the supported 8 MiB offline file limit.',
        );
    return json;
}
