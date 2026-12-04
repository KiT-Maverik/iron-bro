import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { ReviewCiTokens_Table, ReviewSessions_Table } from '@iron-bro/db/restricted';
import type { CreateReviewCiToken_Output, RevokeReviewCiToken_Output } from '@iron-bro/contracts/mcp';
import type { ReviewCiResults_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { getReviewSession } from './reviewSession.service.js';
import { requireActivePremium } from './reviewProfile.service.js';

const tokenPattern = /^ibci_[a-f0-9]{64}$/;

export async function issueReviewCiToken(
    input: { reviewSessionId: string; expiresInDays?: number },
    userId: string,
): Promise<CreateReviewCiToken_Output> {
    // CI Quality Gate tokens are Premium-only, enforced at the service boundary.
    await requireActivePremium(userId);
    await getReviewSession({ reviewSessionId: input.reviewSessionId }, userId);
    const token = `ibci_${randomBytes(32).toString('hex')}`;
    const expiresAt = new Date(Date.now() + (input.expiresInDays ?? 30) * 86400000);
    const [created] = await db
        .insert(ReviewCiTokens_Table)
        .values({
            userId,
            reviewSessionId: input.reviewSessionId,
            expiresAt,
            tokenHash: createHash('sha256').update(token).digest('hex'),
        })
        .returning({ id: ReviewCiTokens_Table.id });
    if (!created) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not create review token');
    return {
        tokenId: created.id,
        token,
        expiresAt: expiresAt.toISOString(),
        scope: 'review:results:read',
    } satisfies CreateReviewCiToken_Output;
}

export async function revokeReviewCiToken(
    input: { tokenId: string },
    userId: string,
): Promise<RevokeReviewCiToken_Output> {
    const [updated] = await db
        .update(ReviewCiTokens_Table)
        .set({ revokedAt: new Date() })
        .where(and(eq(ReviewCiTokens_Table.id, input.tokenId), eq(ReviewCiTokens_Table.userId, userId)))
        .returning({ id: ReviewCiTokens_Table.id });
    if (!updated) throw new McpHttpError(404, 'TOKEN_NOT_FOUND', 'Review token not found');
    return { revoked: true } satisfies RevokeReviewCiToken_Output;
}

export async function getAuthenticatedCiResults(
    token: string,
    reviewSessionId: string,
): Promise<ReviewCiResults_Output> {
    if (!tokenPattern.test(token)) throw new McpHttpError(401, 'UNAUTHORIZED', 'Invalid review access token');
    const digest = createHash('sha256').update(token).digest('hex');
    const [record] = await db
        .select({
            userId: ReviewCiTokens_Table.userId,
            reviewSessionId: ReviewCiTokens_Table.reviewSessionId,
        })
        .from(ReviewCiTokens_Table)
        .where(
            and(
                eq(ReviewCiTokens_Table.tokenHash, digest),
                eq(ReviewCiTokens_Table.reviewSessionId, reviewSessionId),
                isNull(ReviewCiTokens_Table.revokedAt),
                gt(ReviewCiTokens_Table.expiresAt, new Date()),
            ),
        )
        .limit(1);
    if (!record) throw new McpHttpError(401, 'UNAUTHORIZED', 'Invalid, expired or revoked review access token');
    // A token is a read credential, not a perpetual subscription. Active Premium
    // is required for every CI Quality Gate read, including already-issued tokens.
    await requireActivePremium(record.userId);
    const response = await getReviewSession({ reviewSessionId: record.reviewSessionId }, record.userId);
    return {
        state:
            response.review.status !== 'completed'
                ? 'incomplete'
                : response.review.score === null
                  ? 'completed_no_score'
                  : 'completed_scored',
        review: response.review,
    } satisfies ReviewCiResults_Output;
}
