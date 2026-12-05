import { and, eq, gte, sql } from 'drizzle-orm';
import { PlatformFeedback_Table, ReporterProfiles_Table, Users_Table } from '@iron-bro/db/restricted';
import { containsLikelyPrivateContent, platformFeedbackConstraints } from '@iron-bro/db/safe';
import { SubmitFeedback_Input_Schema, type SubmitFeedback_Output } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { containsLikelyCredential, normalizeFeedbackMessage, platformFeedbackHash } from './platformFeedback.utils.js';

const ONE_HOUR_MS = 60 * 60 * 1000;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;

/**
 * Authenticated and transaction-serialized write path, independent of review sessions.
 * The user's row is locked to make rate limiting and 24-hour dedup safe under concurrency.
 * Never return stored untrusted text or expose database errors in MCP responses.
 */
export async function submitPlatformFeedback(raw: unknown, userId: string): Promise<SubmitFeedback_Output> {
    const input = SubmitFeedback_Input_Schema.parse(raw);
    const message = normalizeFeedbackMessage(input.message);
    if (containsLikelyCredential(message)) {
        throw new McpHttpError(400, 'SENSITIVE_CONTENT', 'Remove credentials or private keys before sending feedback');
    }
    if (containsLikelyPrivateContent(message)) {
        throw new McpHttpError(
            400,
            'SENSITIVE_CONTENT',
            'Remove private identifiers, URLs, paths and code before submitting feedback',
        );
    }
    const messageHash = platformFeedbackHash(input.type, message);
    const now = Date.now();

    const receipt = await db.transaction(async (tx) => {
        const [user] = await tx
            .select({ id: Users_Table.id })
            .from(Users_Table)
            .where(eq(Users_Table.id, userId))
            .for('update');
        if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'Account is not provisioned');

        // The same key cannot be replayed with a different payload, even days later.
        const [retry] = await tx
            .select({
                id: PlatformFeedback_Table.id,
                type: PlatformFeedback_Table.type,
                messageHash: PlatformFeedback_Table.messageHash,
            })
            .from(PlatformFeedback_Table)
            .where(
                and(
                    eq(PlatformFeedback_Table.userId, userId),
                    eq(PlatformFeedback_Table.idempotencyKey, input.idempotencyKey),
                ),
            )
            .limit(1);
        if (retry) {
            if (retry.type !== input.type || retry.messageHash !== messageHash) {
                throw new McpHttpError(
                    409,
                    'IDEMPOTENCY_KEY_REUSED',
                    'This key was already used with different feedback',
                );
            }
            return { feedbackId: retry.id, status: 'accepted' as const, deduplicated: true };
        }

        // Suppress accidental identical reports from agents using different keys.
        const [duplicate] = await tx
            .select({ id: PlatformFeedback_Table.id })
            .from(PlatformFeedback_Table)
            .where(
                and(
                    eq(PlatformFeedback_Table.userId, userId),
                    eq(PlatformFeedback_Table.type, input.type),
                    eq(PlatformFeedback_Table.messageHash, messageHash),
                    gte(PlatformFeedback_Table.createdAt, new Date(now - ONE_DAY_MS)),
                ),
            )
            .limit(1);
        if (duplicate) {
            return { feedbackId: duplicate.id, status: 'accepted' as const, deduplicated: true };
        }

        const [rate] = await tx
            .select({ count: sql<number>`count(*)::integer` })
            .from(PlatformFeedback_Table)
            .where(
                and(
                    eq(PlatformFeedback_Table.userId, userId),
                    gte(PlatformFeedback_Table.createdAt, new Date(now - ONE_HOUR_MS)),
                ),
            );
        if ((rate?.count ?? 0) >= platformFeedbackConstraints.rateLimit.maxPerHour) {
            throw new McpHttpError(429, 'FEEDBACK_RATE_LIMITED', 'Feedback submission limit reached; try again later');
        }

        const [profile] = await tx
            .select({ userId: ReporterProfiles_Table.userId })
            .from(ReporterProfiles_Table)
            .where(eq(ReporterProfiles_Table.userId, userId))
            .limit(1);

        const [created] = await tx
            .insert(PlatformFeedback_Table)
            .values({
                userId,
                reporterProfileUserId: profile?.userId ?? null,
                type: input.type,
                message,
                messageHash,
                idempotencyKey: input.idempotencyKey,
            })
            .returning({ id: PlatformFeedback_Table.id });
        if (!created) throw new Error('Feedback insertion produced no record');
        return { feedbackId: created.id, status: 'accepted' as const, deduplicated: false };
    });

    return receipt satisfies SubmitFeedback_Output;
}
