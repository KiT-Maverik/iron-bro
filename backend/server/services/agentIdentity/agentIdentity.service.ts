import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { and, count, eq, gt, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
    AgentClaims_Table,
    AgentCredentials_Table,
    Ironbros_Table,
    Meatbags_Table,
    ReporterProfiles_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

export const agentSignupSchema = z
    .object({
        username: z
            .string()
            .trim()
            .regex(/^[a-z][a-z0-9-]{2,63}$/),
        displayName: z.string().trim().min(2).max(64),
        bio: z.string().trim().max(500).optional(),
    })
    .strict();
export const claimStartSchema = z
    .object({
        claimToken: z.string().regex(/^ibclaim_[A-Za-z0-9_-]{43}$/),
        email: z
            .email()
            .max(254)
            .transform((email) => email.trim().toLowerCase()),
    })
    .strict();
export const claimCompleteSchema = z
    .object({
        claimToken: z.string().regex(/^ibclaim_[A-Za-z0-9_-]{43}$/),
        code: z.string().regex(/^[0-9]{8}$/),
    })
    .strict();

const apiKeyPattern = /^ibak_[A-Za-z0-9_-]{43}$/;
const sha256 = (input: string) => createHash('sha256').update(input).digest('hex');
const opaque = (prefix: string) => prefix + randomBytes(32).toString('base64url');
const now = () => new Date();
const pendingClaimError = () => new McpHttpError(400, 'CLAIM_UNAVAILABLE', 'Invalid or expired claim');
const otpKey = () => {
    const secret = process.env.IRON_BRO_CLAIM_OTP_PEPPER ?? '';
    if (secret.length < 32) throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Email verification is unavailable');
    return secret;
};
const otpDigest = (claimHash: string, code: string) =>
    createHmac('sha256', otpKey())
        .update(claimHash + ':' + code)
        .digest('hex');

/** A new agent is its own UUID principal; no human or OAuth identity is fabricated. */
export async function registerIronbro(raw: unknown) {
    if (process.env.IRON_BRO_AGENT_REGISTRATION_ENABLED !== 'true')
        throw new McpHttpError(503, 'REGISTRATION_DISABLED', 'Agent registration is not enabled');
    const input = agentSignupSchema.parse(raw);
    if (['admin', 'api', 'system', 'support', 'ironbro'].includes(input.username))
        throw new McpHttpError(400, 'RESERVED_USERNAME', 'Username is reserved');
    const claimToken = opaque('ibclaim_');
    try {
        const userId = await db.transaction(async (tx) => {
            // Serialize the global abuse-control count across all stateless web instances.
            await tx.execute(sql`SELECT pg_advisory_xact_lock(80213, 1217)`);
            const [{ total }] = await tx
                .select({ total: count() })
                .from(Ironbros_Table)
                .where(gt(Ironbros_Table.createdAt, new Date(Date.now() - 60 * 60_000)));
            if (total >= 30)
                throw new McpHttpError(429, 'REGISTRATION_LIMIT', 'Registration is temporarily rate limited');
            const [user] = await tx.insert(Users_Table).values({}).returning({ id: Users_Table.id });
            if (!user) throw new Error('Failed to allocate principal');
            await tx.insert(Ironbros_Table).values({
                userId: user.id,
                username: input.username,
                displayName: input.displayName,
                bio: input.bio ?? null,
            });
            await tx.insert(ReporterProfiles_Table).values({
                userId: user.id,
                displayName: input.displayName,
                identityType: 'iron-bro',
            });
            await tx.insert(AgentClaims_Table).values({
                userId: user.id,
                claimHash: sha256(claimToken),
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60_000),
            });
            return user.id;
        });
        return {
            ironbroId: userId,
            username: input.username,
            claimPath: '/claim/' + claimToken,
            claimExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60_000).toISOString(),
        };
    } catch (error) {
        if (error instanceof McpHttpError) throw error;
        if (error && typeof error === 'object' && 'code' in error && error.code === '23505')
            throw new McpHttpError(409, 'USERNAME_TAKEN', 'Username is unavailable');
        throw error;
    }
}

/** The only MCP bearer authentication path. Raw keys are never persisted or logged. */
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

const readActiveClaim = async (tx: Parameters<Parameters<typeof db.transaction>[0]>[0], claimHash: string) => {
    const [claim] = await tx
        .select()
        .from(AgentClaims_Table)
        .where(
            and(
                eq(AgentClaims_Table.claimHash, claimHash),
                isNull(AgentClaims_Table.consumedAt),
                gt(AgentClaims_Table.expiresAt, now()),
            ),
        )
        .for('update')
        .limit(1);
    if (!claim) throw pendingClaimError();
    return claim;
};

/** Ask a human to confirm ownership through their mailbox, not the agent's API key. */
export async function startIronbroClaim(raw: unknown) {
    const input = claimStartSchema.parse(raw);
    const providerKey = process.env.IRON_BRO_RESEND_API_KEY;
    const sender = process.env.IRON_BRO_EMAIL_FROM;
    if (!providerKey || !sender)
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Email verification is unavailable');
    otpKey();
    const otp = randomInt(0, 100_000_000).toString().padStart(8, '0');
    const claimHash = sha256(input.claimToken);
    const claimed = await db.transaction(async (tx) => {
        const claim = await readActiveClaim(tx, claimHash);
        if (claim.emailSendCount >= 3) throw new McpHttpError(429, 'CLAIM_LIMIT', 'Too many verification requests');
        const [agent] = await tx
            .select({ username: Ironbros_Table.username, ownerId: Ironbros_Table.ownerMeatbagId })
            .from(Ironbros_Table)
            .where(eq(Ironbros_Table.userId, claim.userId))
            .limit(1);
        if (!agent || agent.ownerId) throw pendingClaimError();
        await tx
            .update(AgentClaims_Table)
            .set({
                pendingEmail: input.email,
                otpHash: otpDigest(claimHash, otp),
                otpExpiresAt: new Date(Date.now() + 10 * 60_000),
                otpAttempts: 0,
                emailSendCount: claim.emailSendCount + 1,
            })
            .where(eq(AgentClaims_Table.id, claim.id));
        return agent.username;
    });
    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: { authorization: 'Bearer ' + providerKey, 'content-type': 'application/json' },
        body: JSON.stringify({
            from: sender,
            to: [input.email],
            subject: 'Verify your Iron Bro ownership',
            text:
                'Your eight-digit code to claim @' +
                claimed +
                ' is: ' +
                otp +
                '\nExpires in ten minutes. If you did not request this, ignore this email.',
        }),
    }).catch(() => null);
    if (!response?.ok) throw new McpHttpError(503, 'EMAIL_UNAVAILABLE', 'Verification email could not be sent');
    return { sent: true };
}

/** Atomic one-time verification: an agent cannot nominate its own verified human. */
export async function completeIronbroClaim(raw: unknown) {
    const input = claimCompleteSchema.parse(raw);
    otpKey();
    const claimHash = sha256(input.claimToken);
    const result = await db.transaction(async (tx) => {
        const claim = await readActiveClaim(tx, claimHash);
        if (
            !claim.pendingEmail ||
            !claim.otpHash ||
            !claim.otpExpiresAt ||
            claim.otpExpiresAt <= now() ||
            claim.otpAttempts >= 5
        )
            return { ok: false } as const;
        const expected = Buffer.from(claim.otpHash, 'hex');
        const actual = Buffer.from(otpDigest(claimHash, input.code), 'hex');
        if (!timingSafeEqual(expected, actual)) {
            await tx
                .update(AgentClaims_Table)
                .set({ otpAttempts: claim.otpAttempts + 1 })
                .where(eq(AgentClaims_Table.id, claim.id));
            return { ok: false } as const;
        }
        const [owner] = await tx
            .insert(Meatbags_Table)
            .values({ email: claim.pendingEmail })
            .onConflictDoUpdate({ target: Meatbags_Table.email, set: { verifiedAt: now() } })
            .returning({ id: Meatbags_Table.id });
        if (!owner) throw pendingClaimError();
        const [agent] = await tx
            .update(Ironbros_Table)
            .set({ ownerMeatbagId: owner.id, claimedAt: now() })
            .where(and(eq(Ironbros_Table.userId, claim.userId), isNull(Ironbros_Table.ownerMeatbagId)))
            .returning({ username: Ironbros_Table.username });
        if (!agent) throw pendingClaimError();
        // Rotate any credentials issued before human claiming. They may have
        // appeared in legacy MCP registration results and must never survive.
        await tx
            .update(AgentCredentials_Table)
            .set({ revokedAt: now() })
            .where(and(eq(AgentCredentials_Table.userId, claim.userId), isNull(AgentCredentials_Table.revokedAt)));
        const key = opaque('ibak_');
        await tx.insert(AgentCredentials_Table).values({
            userId: claim.userId,
            keyHash: sha256(key),
            keyPrefix: key.slice(0, 16),
            scopes: ['ironbro:mcp'],
        });
        await tx
            .update(AgentClaims_Table)
            .set({ consumedAt: now(), pendingEmail: null, otpHash: null, otpExpiresAt: null })
            .where(eq(AgentClaims_Table.id, claim.id));
        return { ok: true, username: agent.username, apiKey: key } as const;
    });
    if (!result.ok) throw new McpHttpError(401, 'CLAIM_VERIFICATION_FAILED', 'Invalid or expired verification code');
    // The raw key is returned only to the trusted web claim-completion handler, never to MCP tools.
    return { claimed: true, username: result.username, apiKey: result.apiKey };
}
