import { createHash, randomBytes } from 'node:crypto';
import { and, desc, eq, gt } from 'drizzle-orm';
import { ReviewSessions_Table, Subscriptions_Table } from '@iron-bro/db/restricted';
import type {
    WebReviewHistory_Output,
    WebReviewDetail_Output,
    WebReviewComparison_Output,
    WebReviewSharing_Output,
} from '@iron-bro/contracts/api';
import { db } from '../lib/postgres.js';
import { McpHttpError } from './mcp/mcp.errors.js';
import { getReviewSession, requireNoPendingFreeDelivery } from './mcp/reviewSession.service.js';
import { requireActivePremium } from './mcp/reviewProfile.service.js';
import { visibilityAfterShareRevocation } from './reviewVisibility.js';

export async function hasActivePremium(userId: string) {
    const [sub] = await db
        .select({ id: Subscriptions_Table.id })
        .from(Subscriptions_Table)
        .where(
            and(
                eq(Subscriptions_Table.userId, userId),
                eq(Subscriptions_Table.status, 'active'),
                gt(Subscriptions_Table.currentPeriodEnd, new Date()),
            ),
        )
        .limit(1);
    return Boolean(sub);
}

/** History is Premium-only. Explicit ID detail remains owner-readable after downgrade. */
export async function listReviewHistory(
    userId: string,
    input: {
        status?: 'open' | 'completed' | 'cancelled';
        reviewProfileId?: string;
        limit?: number;
    },
): Promise<WebReviewHistory_Output> {
    await requireActivePremium(userId);
    const rows = await db
        .select()
        .from(ReviewSessions_Table)
        .where(
            and(
                eq(ReviewSessions_Table.userId, userId),
                ...(input.status ? [eq(ReviewSessions_Table.status, input.status)] : []),
                ...(input.reviewProfileId ? [eq(ReviewSessions_Table.reviewProfileId, input.reviewProfileId)] : []),
            ),
        )
        .orderBy(desc(ReviewSessions_Table.createdAt), desc(ReviewSessions_Table.id))
        .limit(input.limit ?? 20);
    const reviews = await Promise.all(
        rows.map(async (row) => ({
            ...(await getReviewSession({ reviewSessionId: row.id }, userId)).review,
            name: row.name,
            description: row.description,
            createdTier: row.createdTier,
            reviewProfileId: row.reviewProfileId,
            hasShareLink: row.visibility === 'unlisted' && Boolean(row.shareTokenHash),
        })),
    );
    return { reviews } satisfies WebReviewHistory_Output;
}
export async function getReviewDetails(reviewSessionId: string, userId: string): Promise<WebReviewDetail_Output> {
    const summary = (await getReviewSession({ reviewSessionId }, userId)).review;
    const [row] = await db
        .select({
            name: ReviewSessions_Table.name,
            description: ReviewSessions_Table.description,
            reviewProfileId: ReviewSessions_Table.reviewProfileId,
            createdTier: ReviewSessions_Table.createdTier,
            shareTokenHash: ReviewSessions_Table.shareTokenHash,
        })
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
        .limit(1);
    if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
    return {
        review: {
            ...summary,
            name: row.name,
            description: row.description,
            reviewProfileId: row.reviewProfileId,
            createdTier: row.createdTier,
            hasShareLink: summary.visibility === 'unlisted' && Boolean(row.shareTokenHash),
        },
    } satisfies WebReviewDetail_Output;
}
export async function updateReviewDetails(
    reviewSessionId: string,
    userId: string,
    input: {
        name?: string | null;
        description?: string | null;
    },
): Promise<WebReviewDetail_Output> {
    if (!Object.keys(input).length)
        throw new McpHttpError(400, 'INVALID_ARGUMENTS', 'Provide a name or description update');
    const [changed] = await db
        .update(ReviewSessions_Table)
        .set({
            ...(input.name !== undefined ? { name: input.name } : {}),
            ...(input.description !== undefined ? { description: input.description } : {}),
        })
        .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
        .returning({ id: ReviewSessions_Table.id });
    if (!changed) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
    return getReviewDetails(reviewSessionId, userId);
}

/** Explicit owner opt-in, rotation, or revocation; token material is returned only once. */
export async function updateReviewSharing(
    reviewSessionId: string,
    userId: string,
    action: 'enable' | 'rotate' | 'disable',
): Promise<WebReviewSharing_Output> {
    return db.transaction(async (tx) => {
        const [row] = await tx
            .select()
            .from(ReviewSessions_Table)
            .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
            .for('update')
            .limit(1);
        if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
        if (action === 'disable') {
            // Link revocation is available to every owner, but Free-created reviews
            // never transition into Premium-only private visibility.
            await tx
                .update(ReviewSessions_Table)
                .set({ visibility: visibilityAfterShareRevocation(row.createdTier), shareTokenHash: null })
                .where(eq(ReviewSessions_Table.id, row.id));
            return { sharing: false, sharePath: null } satisfies WebReviewSharing_Output;
        }
        if (row.createdTier === 'premium') {
            // Entitlement is verified on every new sharing decision; it is not
            // inferred from the tier in which the review was originally created.
            const [sub] = await tx
                .select({ id: Subscriptions_Table.id })
                .from(Subscriptions_Table)
                .where(
                    and(
                        eq(Subscriptions_Table.userId, userId),
                        eq(Subscriptions_Table.status, 'active'),
                        gt(Subscriptions_Table.currentPeriodEnd, new Date()),
                    ),
                )
                .limit(1);
            if (!sub) throw new McpHttpError(403, 'PREMIUM_REQUIRED', 'Premium required to share this review');
        }
        const token = randomBytes(32).toString('hex');
        await tx
            .update(ReviewSessions_Table)
            .set({
                visibility: 'unlisted',
                shareTokenHash: createHash('sha256').update(token).digest('hex'),
            })
            .where(eq(ReviewSessions_Table.id, row.id));
        return { sharing: true, sharePath: `/reviews/share/${token}` } satisfies WebReviewSharing_Output;
    });
}
export async function cancelReview(reviewSessionId: string, userId: string): Promise<WebReviewDetail_Output> {
    await db.transaction(async (tx) => {
        const [row] = await tx
            .select()
            .from(ReviewSessions_Table)
            .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
            .for('update')
            .limit(1);
        if (!row) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
        if (row.status === 'completed')
            throw new McpHttpError(409, 'REVIEW_CLOSED', 'A completed review cannot be cancelled');
        if (row.status === 'open') await requireNoPendingFreeDelivery(tx, row.id);
        if (row.status === 'open')
            await tx
                .update(ReviewSessions_Table)
                .set({ status: 'cancelled' })
                .where(eq(ReviewSessions_Table.id, row.id));
    });
    return getReviewDetails(reviewSessionId, userId);
}
export async function compareReviews(userId: string, left: string, right: string): Promise<WebReviewComparison_Output> {
    await requireActivePremium(userId);
    const [first, second] = await Promise.all([
        getReviewSession({ reviewSessionId: left }, userId),
        getReviewSession({ reviewSessionId: right }, userId),
    ]);
    const a = first.review,
        b = second.review;
    return {
        left: a,
        right: b,
        scoreDelta: a.score === null || b.score === null ? null : b.score - a.score,
        coverageDelta: a.coverage === null || b.coverage === null ? null : b.coverage - a.coverage,
        checkedDelta: b.checked - a.checked,
        suspectedDelta: b.suspected - a.suspected,
        caveat: 'Observational samples may differ in scope; score changes alone do not prove quality change.',
    } satisfies WebReviewComparison_Output;
}
