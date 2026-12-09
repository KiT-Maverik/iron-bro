import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { and, count, eq, gt, isNull, sql } from 'drizzle-orm';
import { HumanStepups_Table, Ironbros_Table, Meatbags_Table, ReporterProfiles_Table } from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

export type StepUpAction =
    'security-grant' | 'safeguard-update' | 'identity-create' | 'identity-update' | 'identity-read';
export interface StepUpContext {
    userId: string;
    sessionBearer: string;
    action: StepUpAction;
    payload: unknown;
    identityVersion: number;
    /** Current verified human owner; only bound into security action challenges. */
    humanOwnerId?: string;
}
const denied = () => new McpHttpError(403, 'HUMAN_STEP_UP_REQUIRED', 'Fresh verified human confirmation required');
const hash = (s: string) => createHash('sha256').update(s).digest('hex');
const pepper = () => {
    const value = process.env.IRON_BRO_CLAIM_OTP_PEPPER ?? '';
    if (value.length < 32) throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Email verification is unavailable');
    return value;
};
const otpHash = (id: string, code: string) =>
    createHmac('sha256', pepper())
        .update('step:' + id + ':' + code)
        .digest('hex');

function canonical(value: unknown): string {
    if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
    if (value && typeof value === 'object')
        return (
            '{' +
            Object.entries(value)
                .filter(([, v]) => v !== undefined)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, v]) => JSON.stringify(key) + ':' + canonical(v))
                .join(',') +
            '}'
        );
    return JSON.stringify(value);
}
function contextHash(context: StepUpContext): string {
    return hash(
        canonical({
            userId: context.userId,
            sessionHash: hash(context.sessionBearer),
            action: context.action,
            payload: context.payload,
            identityVersion: context.identityVersion,
            humanOwnerId: context.humanOwnerId,
        }),
    );
}
export async function currentIdentityVersion(userId: string): Promise<number> {
    const [row] = await db
        .select({ updatedAt: ReporterProfiles_Table.updatedAt })
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    return row?.updatedAt.getTime() ?? 0;
}

/** A browser session alone is not human proof. Resolve the verified owner in the DB. */
export async function currentVerifiedHumanOwnerId(userId: string): Promise<string> {
    const [row] = await db
        .select({ verifiedAt: Meatbags_Table.verifiedAt, humanOwnerId: Ironbros_Table.ownerMeatbagId })
        .from(Ironbros_Table)
        .innerJoin(Meatbags_Table, eq(Ironbros_Table.ownerMeatbagId, Meatbags_Table.id))
        .where(eq(Ironbros_Table.userId, userId))
        .limit(1);
    if (!row?.verifiedAt || !row.humanOwnerId)
        throw new McpHttpError(403, 'HUMAN_STEP_UP_UNAVAILABLE', 'Claimed human email verification required');
    return row.humanOwnerId;
}

export async function ensureStepUpSupported(userId: string): Promise<void> {
    await currentVerifiedHumanOwnerId(userId);
}

/** Issue a 5-minute code, bound to the exact web session + action + payload + identity revision. */
export async function issueHumanStepUpChallenge(context: StepUpContext) {
    const apiKey = process.env.IRON_BRO_RESEND_API_KEY,
        sender = process.env.IRON_BRO_EMAIL_FROM;
    if (!apiKey || !sender) throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Email verification is unavailable');
    pepper();
    const [owner] = await db
        .select({ email: Meatbags_Table.email })
        .from(Ironbros_Table)
        .innerJoin(Meatbags_Table, eq(Ironbros_Table.ownerMeatbagId, Meatbags_Table.id))
        .where(eq(Ironbros_Table.userId, context.userId))
        .limit(1);
    if (!owner) throw denied();
    const challengeId = randomUUID(),
        code = randomInt(0, 100_000_000).toString().padStart(8, '0');
    const expiresAt = new Date(Date.now() + 5 * 60_000);
    await db.transaction(async (tx) => {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${context.userId}))`);
        const [active] = await tx
            .select({ total: count() })
            .from(HumanStepups_Table)
            .where(
                and(
                    eq(HumanStepups_Table.userId, context.userId),
                    gt(HumanStepups_Table.createdAt, new Date(Date.now() - 15 * 60_000)),
                ),
            );
        if ((active?.total ?? 0) >= 5)
            throw new McpHttpError(429, 'HUMAN_STEP_UP_LIMIT', 'Too many verification requests');
        await tx.insert(HumanStepups_Table).values({
            id: challengeId,
            userId: context.userId,
            contextHash: contextHash(context),
            otpHash: otpHash(challengeId, code),
            expiresAt,
        });
    });
    const sent = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
        headers: { authorization: 'Bearer ' + apiKey, 'content-type': 'application/json' },
        body: JSON.stringify({
            from: sender,
            to: [owner.email],
            subject: 'Confirm your Iron Bro action',
            text:
                'Your eight-digit confirmation code for ' +
                context.action +
                ' is ' +
                code +
                '\nExpires in five minutes. If you did not request this, ignore this email.',
        }),
    }).catch(() => null);
    if (!sent?.ok) throw new McpHttpError(503, 'EMAIL_UNAVAILABLE', 'Could not deliver confirmation code');
    return { challengeId, expiresAt: expiresAt.toISOString() };
}

/** Check email OTP; return a new, high-entropy, one-use capability for the particular action. */
export async function completeHumanStepUp(
    challengeId: string,
    code: string,
    context: StepUpContext,
): Promise<{ stepUpToken: string }> {
    if (!/^[0-9]{8}$/.test(code)) throw denied();
    const result = await db.transaction(async (tx) => {
        const [row] = await tx
            .select()
            .from(HumanStepups_Table)
            .where(eq(HumanStepups_Table.id, challengeId))
            .for('update')
            .limit(1);
        if (
            !row ||
            row.userId !== context.userId ||
            row.contextHash !== contextHash(context) ||
            row.expiresAt <= new Date() ||
            row.attempts >= 5 ||
            row.verifiedAt ||
            row.consumedAt
        )
            return null;
        const expected = Buffer.from(row.otpHash, 'hex'),
            actual = Buffer.from(otpHash(challengeId, code), 'hex');
        if (!timingSafeEqual(expected, actual)) {
            await tx
                .update(HumanStepups_Table)
                .set({ attempts: row.attempts + 1 })
                .where(eq(HumanStepups_Table.id, row.id));
            return null;
        }
        const token = 'ibhuman_' + randomBytes(32).toString('base64url');
        await tx
            .update(HumanStepups_Table)
            .set({ tokenHash: hash(token), verifiedAt: new Date() })
            .where(eq(HumanStepups_Table.id, row.id));
        return { stepUpToken: token };
    });
    if (!result) throw denied();
    return result;
}

/** Consume a scoped challenge before any sensitive action; agent keys cannot call this successfully. */
export async function requireHumanStepUp(raw: string | undefined, context: StepUpContext): Promise<void> {
    if (!raw || !/^ibhuman_[A-Za-z0-9_-]{43}$/.test(raw)) throw denied();
    const result = await db.transaction(async (tx) => {
        const [row] = await tx
            .select()
            .from(HumanStepups_Table)
            .where(and(eq(HumanStepups_Table.tokenHash, hash(raw)), eq(HumanStepups_Table.userId, context.userId)))
            .for('update')
            .limit(1);
        if (
            !row ||
            !row.verifiedAt ||
            row.consumedAt ||
            row.expiresAt <= new Date() ||
            row.contextHash !== contextHash(context)
        )
            return false;
        await tx.update(HumanStepups_Table).set({ consumedAt: new Date() }).where(eq(HumanStepups_Table.id, row.id));
        return true;
    });
    if (!result) throw denied();
}
