import { createHash, randomBytes } from 'node:crypto';
import { and, count, eq, gt, isNull } from 'drizzle-orm';
import { ReviewWebLoginCodes_Table, ReviewWebSessions_Table, Users_Table } from '@iron-bro/db/restricted';
import type { CreateWebLoginCode_Output } from '@iron-bro/contracts/mcp';
import type { WebLoginExchange_Output } from '@iron-bro/contracts/api';
import { db } from '../lib/postgres.js';
import { McpHttpError } from './mcp/mcp.errors.js';

const loginPattern = /^iblogin_[a-f0-9]{64}$/;
const sessionPattern = /^ibweb_[a-f0-9]{64}$/;
const digest = (value: string) => createHash('sha256').update(value).digest('hex');

/** Only an authenticated MCP identity may request a browser sign-in challenge. */
export async function issueWebLoginCode(
    _input: Record<string, never>,
    userId: string,
): Promise<CreateWebLoginCode_Output> {
    const [user] = await db.select({ id: Users_Table.id }).from(Users_Table).where(eq(Users_Table.id, userId)).limit(1);
    if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP user is not provisioned');
    const [pending] = await db
        .select({ total: count() })
        .from(ReviewWebLoginCodes_Table)
        .where(
            and(
                eq(ReviewWebLoginCodes_Table.userId, userId),
                isNull(ReviewWebLoginCodes_Table.consumedAt),
                gt(ReviewWebLoginCodes_Table.expiresAt, new Date()),
            ),
        );
    if ((pending?.total ?? 0) >= 3)
        throw new McpHttpError(429, 'TOO_MANY_LOGIN_CODES', 'Too many active sign-in codes');
    const code = `iblogin_${randomBytes(32).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 10 * 60_000);
    await db.insert(ReviewWebLoginCodes_Table).values({
        userId,
        codeHash: digest(code),
        expiresAt,
    });
    return {
        code,
        expiresAt: expiresAt.toISOString(),
        signInPath: '/reviews/login',
    } satisfies CreateWebLoginCode_Output;
}

/** Exchange consumes a high-entropy short-lived code exactly once. */
export async function exchangeWebLoginCode(code: string): Promise<WebLoginExchange_Output> {
    if (!loginPattern.test(code)) throw new McpHttpError(401, 'UNAUTHORIZED', 'Invalid or expired code');
    return db.transaction(async (tx) => {
        const [challenge] = await tx
            .select()
            .from(ReviewWebLoginCodes_Table)
            .where(
                and(
                    eq(ReviewWebLoginCodes_Table.codeHash, digest(code)),
                    isNull(ReviewWebLoginCodes_Table.consumedAt),
                    gt(ReviewWebLoginCodes_Table.expiresAt, new Date()),
                ),
            )
            .for('update')
            .limit(1);
        if (!challenge) throw new McpHttpError(401, 'UNAUTHORIZED', 'Invalid or expired code');
        await tx
            .update(ReviewWebLoginCodes_Table)
            .set({ consumedAt: new Date() })
            .where(eq(ReviewWebLoginCodes_Table.id, challenge.id));
        const token = `ibweb_${randomBytes(32).toString('hex')}`;
        const expiresAt = new Date(Date.now() + 7 * 86400_000);
        await tx.insert(ReviewWebSessions_Table).values({
            userId: challenge.userId,
            tokenHash: digest(token),
            expiresAt,
        });
        return { token, expiresAt: expiresAt.toISOString() } satisfies WebLoginExchange_Output;
    });
}

/** User identity comes solely from the hashed secret, never from request params. */
export async function authenticateWebSession(token: string): Promise<string> {
    if (!sessionPattern.test(token)) throw new McpHttpError(401, 'UNAUTHORIZED', 'Session expired or invalid');
    const [record] = await db
        .select({ userId: ReviewWebSessions_Table.userId })
        .from(ReviewWebSessions_Table)
        .where(
            and(
                eq(ReviewWebSessions_Table.tokenHash, digest(token)),
                isNull(ReviewWebSessions_Table.revokedAt),
                gt(ReviewWebSessions_Table.expiresAt, new Date()),
            ),
        )
        .limit(1);
    if (!record) throw new McpHttpError(401, 'UNAUTHORIZED', 'Session expired or invalid');
    return record.userId;
}

export async function revokeWebSession(token: string) {
    if (!sessionPattern.test(token)) return;
    await db
        .update(ReviewWebSessions_Table)
        .set({ revokedAt: new Date() })
        .where(eq(ReviewWebSessions_Table.tokenHash, digest(token)));
}
