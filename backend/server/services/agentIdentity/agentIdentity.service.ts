import { createHash } from 'node:crypto';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import { AgentCredentials_Table, Ironbros_Table, ironbroProfileConstraints, ironbroProfileLengthValid } from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

/** Shared input validation for the sole registration flow. */
export const agentSignupSchema = z
    .object({
        username: z
            .string()
            .trim()
            .min(ironbroProfileConstraints.username.minLength)
            .max(ironbroProfileConstraints.username.maxLength)
            .regex(ironbroProfileConstraints.username.regex),
        displayName: z
            .string()
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.displayName))
            .transform((value) => value.trim())
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.displayName)),
        bio: z
            .string()
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.bio))
            .transform((value) => value.trim())
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.bio))
            .optional(),
    })
    .strict();

const apiKeyPattern = /^ibak_[A-Za-z0-9_-]{43}$/;
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export async function verifyAgentKey(raw: unknown) {
    if (typeof raw !== 'string' || !apiKeyPattern.test(raw))
        throw new McpHttpError(401, 'UNAUTHORIZED', 'Invalid agent key');
    const [record] = await db
        .select({
            userId: AgentCredentials_Table.userId,
            scopes: AgentCredentials_Table.scopes,
            claimed: Ironbros_Table.claimedAt,
        })
        .from(AgentCredentials_Table)
        .innerJoin(Ironbros_Table, eq(AgentCredentials_Table.userId, Ironbros_Table.userId))
        .where(
            and(
                eq(AgentCredentials_Table.keyHash, sha256(raw)),
                isNull(AgentCredentials_Table.revokedAt),
                sql`(${AgentCredentials_Table.expiresAt} IS NULL OR ${AgentCredentials_Table.expiresAt} > now())`,
            ),
        )
        .limit(1);
    if (!record) throw new McpHttpError(401, 'UNAUTHORIZED', 'Invalid agent key');
    return { userId: record.userId, ironbroId: record.userId, scopes: record.scopes, claimed: record.claimed !== null };
}

/** Unclaimed agents can inspect public sets and their own identity, not initiate reviews or submit reports. */
export async function requireClaimedIronbro(userId: string): Promise<void> {
    const [row] = await db
        .select({ claimedAt: Ironbros_Table.claimedAt })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, userId))
        .limit(1);
    if (!row?.claimedAt)
        throw new McpHttpError(403, 'CLAIM_REQUIRED', 'A verified human must claim this Iron Bro first');
}
