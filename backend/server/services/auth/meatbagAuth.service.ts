import { createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { and, eq, gt, isNull, lt, sql } from 'drizzle-orm';
import { queueAuthEmail } from './mailOutbox.js';
import {
    AgentCredentials_Table,
    AgentWebSessions_Table,
    Ironbros_Table,
    MeatbagAuthRates_Table,
    MeatbagLoginOtps_Table,
    MeatbagPasswords_Table,
    MeatbagSessions_Table,
    Meatbags_Table,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { verifyAgentKey } from '../agentIdentity/agentIdentity.service.js';
import { verifiedRegistrationOwnerForSession } from '../agentIdentity/registrationCore.service.js';
import { hashPassword, verifyPassword } from './passwords.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { z } from 'zod';
import { ownerSuperuserScopes, type OwnerSuperuserScope } from '@iron-bro/db/safe';

/** Distinct, non-interchangeable principals: human ownership is not an agent scope. */
export type HumanPrincipal = {
    type: 'human';
    meatbagId: string;
    sessionId: string;
    stepupAt: Date | null;
    stepupScopes: OwnerSuperuserScope[];
};
export type AgentPrincipal = { type: 'agent'; ironbroId: string; sessionId: string };
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Purpose = 'login' | 'stepup';

const humanPattern = /^ibh_[A-Za-z0-9_-]{43}$/;
const agentPattern = /^ibagent_[A-Za-z0-9_-]{43}$/;
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const randomToken = (prefix: string) => prefix + randomBytes(32).toString('base64url');
const SESSION_MS = 7 * 24 * 60 * 60_000; // Absolute expiry; no silent sliding renewal.
const AGENT_SESSION_MS = 24 * 60 * 60_000;
const OTP_MS = 5 * 60_000;
export const OWNER_SUPERUSER_WINDOW_MS = 5 * 60_000;
const RECENT_STEPUP_MS = OWNER_SUPERUSER_WINDOW_MS;
const WINDOW_MS = 15 * 60_000;
const invalid = () => new McpHttpError(401, 'AUTH_FAILED', 'Invalid or expired credentials');
const forbidden = () => new McpHttpError(403, 'HUMAN_OWNER_REQUIRED', 'Verified Meatbag sign-in required');

function pepper(): string {
    const secret = process.env.IRON_BRO_CLAIM_OTP_PEPPER ?? '';
    if (secret.length < 32) throw new McpHttpError(503, 'AUTH_NOT_CONFIGURED', 'Authentication unavailable');
    return secret;
}
const keyed = (domain: string, value: string) =>
    createHmac('sha256', pepper())
        .update(domain + ':' + value)
        .digest('hex');
const otpDigest = (id: string, code: string) => keyed('meatbag-login-otp', id + ':' + code);
const emailDigest = (email: string) => keyed('meatbag-login-email', email);
const normalizedEmail = (email: string) => email.trim().toLowerCase();

function equalDigest(a: string, b: string): boolean {
    const x = Buffer.from(a, 'hex'),
        y = Buffer.from(b, 'hex');
    return x.length === 32 && y.length === 32 && timingSafeEqual(x, y);
}

/** PostgreSQL lock avoids cross-instance race bypass; hashes never contain raw emails or IPs. */
async function rateLimit(key: string, max: number, windowMs = WINDOW_MS): Promise<void> {
    const hash = keyed('rate', key);
    await db.transaction(async (tx) => {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${hash}))`);
        const [record] = await tx
            .select()
            .from(MeatbagAuthRates_Table)
            .where(eq(MeatbagAuthRates_Table.keyHash, hash))
            .for('update')
            .limit(1);
        const current = Date.now();
        if (!record) {
            await tx.insert(MeatbagAuthRates_Table).values({ keyHash: hash, attempts: 1 });
        } else if (record.windowStart.getTime() <= current - windowMs) {
            await tx
                .update(MeatbagAuthRates_Table)
                .set({ attempts: 1, windowStart: new Date(current) })
                .where(eq(MeatbagAuthRates_Table.keyHash, hash));
        } else if (record.attempts >= max) {
            throw new McpHttpError(429, 'AUTH_RATE_LIMITED', 'Too many attempts. Try again later.');
        } else {
            await tx
                .update(MeatbagAuthRates_Table)
                .set({ attempts: record.attempts + 1 })
                .where(eq(MeatbagAuthRates_Table.keyHash, hash));
        }
    });
}

async function verifiedMeatbag(email: string) {
    const [owner] = await db
        .select({ id: Meatbags_Table.id, email: Meatbags_Table.email })
        .from(Meatbags_Table)
        .where(and(eq(Meatbags_Table.email, normalizedEmail(email)), sql`${Meatbags_Table.verifiedAt} IS NOT NULL`))
        .limit(1);
    return owner ?? null;
}

async function insertHumanSession(
    tx: Transaction,
    meatbagId: string,
    stepupAt: Date | null,
    stepupScopes: readonly OwnerSuperuserScope[] = [],
    singleUse = false,
) {
    const token = randomToken('ibh_');
    const expiresAt = new Date(Date.now() + SESSION_MS);
    await tx
        .insert(MeatbagSessions_Table)
        .values({
            meatbagId,
            tokenHash: digest(token),
            expiresAt,
            stepupAt,
            stepupScopes: [...stepupScopes],
            singleUse,
        });
    return { token, expiresAt: expiresAt.toISOString(), scope: 'human' as const };
}
async function insertAgentSession(ironbroId: string, credentialId: string) {
    const token = randomToken('ibagent_');
    const expiresAt = new Date(Date.now() + AGENT_SESSION_MS);
    await db.insert(AgentWebSessions_Table).values({ ironbroId, credentialId, tokenHash: digest(token), expiresAt });
    return { token, expiresAt: expiresAt.toISOString(), scope: 'agent' as const, ironbroId };
}

export async function authenticateHuman(raw: string): Promise<HumanPrincipal> {
    if (!humanPattern.test(raw)) throw forbidden();
    const [session] = await db
        .select({
            sessionId: MeatbagSessions_Table.id,
            meatbagId: MeatbagSessions_Table.meatbagId,
            stepupAt: MeatbagSessions_Table.stepupAt,
            stepupScopes: MeatbagSessions_Table.stepupScopes,
        })
        .from(MeatbagSessions_Table)
        .innerJoin(Meatbags_Table, eq(MeatbagSessions_Table.meatbagId, Meatbags_Table.id))
        .where(
            and(
                eq(MeatbagSessions_Table.tokenHash, digest(raw)),
                isNull(MeatbagSessions_Table.revokedAt),
                gt(MeatbagSessions_Table.expiresAt, new Date()),
                sql`${Meatbags_Table.verifiedAt} IS NOT NULL`,
            ),
        )
        .limit(1);
    if (!session) throw forbidden();
    return {
        type: 'human',
        ...session,
        stepupScopes: session.stepupScopes.filter((scope): scope is OwnerSuperuserScope =>
            (ownerSuperuserScopes as readonly string[]).includes(scope),
        ),
    };
}

export async function authenticateAgentWeb(raw: string): Promise<AgentPrincipal> {
    if (!agentPattern.test(raw)) throw invalid();
    const [record] = await db
        .select({
            sessionId: AgentWebSessions_Table.id,
            ironbroId: AgentWebSessions_Table.ironbroId,
        })
        .from(AgentWebSessions_Table)
        .innerJoin(AgentCredentials_Table, eq(AgentWebSessions_Table.credentialId, AgentCredentials_Table.id))
        .innerJoin(Ironbros_Table, eq(AgentWebSessions_Table.ironbroId, Ironbros_Table.userId))
        .where(
            and(
                eq(AgentWebSessions_Table.tokenHash, digest(raw)),
                eq(AgentWebSessions_Table.ironbroId, AgentCredentials_Table.userId),
                isNull(AgentWebSessions_Table.revokedAt),
                isNull(AgentCredentials_Table.revokedAt),
                gt(AgentWebSessions_Table.expiresAt, new Date()),
                sql`(${AgentCredentials_Table.expiresAt} IS NULL OR ${AgentCredentials_Table.expiresAt} > now())`,
                sql`${Ironbros_Table.claimedAt} IS NOT NULL`,
                sql`'ironbro:mcp' = ANY(${AgentCredentials_Table.scopes})`,
            ),
        )
        .limit(1);
    if (!record) throw invalid();
    return { type: 'agent', ...record };
}

/** Start both known and unknown-address requests identically; no unverified account is created. */
export async function startEmailOtp(
    emailRaw: string,
    purpose: Purpose,
    current?: HumanPrincipal,
    scopes: readonly OwnerSuperuserScope[] = [],
    singleUse = false,
) {
    const email = normalizedEmail(emailRaw);
    const providerKey = process.env.IRON_BRO_RESEND_API_KEY;
    const sender = process.env.IRON_BRO_EMAIL_FROM;
    if (!providerKey || !sender) throw new McpHttpError(503, 'AUTH_NOT_CONFIGURED', 'Email sign-in unavailable');
    pepper();
    if (purpose === 'stepup' && !current) throw forbidden();
    if (
        purpose === 'stepup' &&
        (!scopes.length ||
            scopes.length !== new Set(scopes).size ||
            scopes.some((s) => !(ownerSuperuserScopes as readonly string[]).includes(s)))
    )
        throw new McpHttpError(400, 'INVALID_SUPERUSER_SCOPES', 'Select one or more permitted operations');
    if (purpose === 'login' && (scopes.length || singleUse)) throw forbidden();
    await rateLimit('otp:' + email, 3);
    const owner = await verifiedMeatbag(email);
    if (purpose === 'stepup' && (!owner || owner.id !== current!.meatbagId)) throw forbidden();
    const id = randomUUID();
    const code = randomInt(0, 100_000_000).toString().padStart(8, '0');
    const expiresAt = new Date(Date.now() + OTP_MS);
    await db.transaction(async (tx) => {
        await tx.insert(MeatbagLoginOtps_Table).values({
            id,
            emailHash: emailDigest(email),
            meatbagId: owner?.id ?? null,
            sessionId: purpose === 'stepup' ? current!.sessionId : null,
            purpose,
            scopes: [...scopes],
            singleUse: purpose === 'stepup' && singleUse,
            otpHash: otpDigest(id, code),
            expiresAt,
        });
        await queueAuthEmail(tx, id, owner?.id ?? null, email, code, expiresAt);
    });
    return { accepted: true as const, challengeId: id, expiresAt: expiresAt.toISOString() };
}

export async function beginEmailLogin(email: string) {
    return startEmailOtp(email, 'login');
}

/** Verification and consumption are atomic; retries and parallel submissions cannot reuse an OTP. */
export async function finishEmailOtp(id: string, code: string, purpose: Purpose, rawSession?: string) {
    if (!/^[0-9]{8}$/.test(code)) throw invalid();
    return db
        .transaction(async (tx) => {
            const [row] = await tx
                .select()
                .from(MeatbagLoginOtps_Table)
                .where(eq(MeatbagLoginOtps_Table.id, id))
                .for('update')
                .limit(1);
            const now = new Date();
            if (
                !row ||
                row.purpose !== purpose ||
                row.consumedAt ||
                row.expiresAt <= now ||
                row.attempts >= 5 ||
                !row.meatbagId
            )
                throw invalid();
            if (!equalDigest(row.otpHash, otpDigest(id, code))) {
                await tx
                    .update(MeatbagLoginOtps_Table)
                    .set({ attempts: row.attempts + 1 })
                    .where(eq(MeatbagLoginOtps_Table.id, id));
                // A throwing transaction would roll back the failed-attempt increment.
                return null;
            }
            const [owner] = await tx
                .select({ id: Meatbags_Table.id })
                .from(Meatbags_Table)
                .where(and(eq(Meatbags_Table.id, row.meatbagId), sql`${Meatbags_Table.verifiedAt} IS NOT NULL`))
                .limit(1);
            if (!owner) throw invalid();
            let previousSessionId: string | null = null;
            if (purpose === 'stepup') {
                if (
                    !rawSession ||
                    !humanPattern.test(rawSession) ||
                    !row.sessionId ||
                    !row.scopes.length ||
                    row.scopes.some((scope) => !(ownerSuperuserScopes as readonly string[]).includes(scope))
                )
                    throw invalid();
                const [active] = await tx
                    .select({ id: MeatbagSessions_Table.id })
                    .from(MeatbagSessions_Table)
                    .where(
                        and(
                            eq(MeatbagSessions_Table.id, row.sessionId),
                            eq(MeatbagSessions_Table.tokenHash, digest(rawSession)),
                            eq(MeatbagSessions_Table.meatbagId, row.meatbagId),
                            isNull(MeatbagSessions_Table.revokedAt),
                            gt(MeatbagSessions_Table.expiresAt, now),
                        ),
                    )
                    .for('update')
                    .limit(1);
                if (!active) throw invalid();
                previousSessionId = active.id;
            }
            await tx.update(MeatbagLoginOtps_Table).set({ consumedAt: now }).where(eq(MeatbagLoginOtps_Table.id, id));
            if (previousSessionId)
                await tx
                    .update(MeatbagSessions_Table)
                    .set({ revokedAt: now })
                    .where(eq(MeatbagSessions_Table.id, previousSessionId));
            return insertHumanSession(
                tx,
                owner.id,
                purpose === 'stepup' ? now : null,
                purpose === 'stepup' ? (row.scopes as OwnerSuperuserScope[]) : [],
                purpose === 'stepup' && row.singleUse,
            );
        })
        .then((result) => {
            if (!result) throw invalid();
            return result;
        });
}

/** Passwordless accounts stay passwordless. Incorrect / unknown email responses are identical. */
export async function signInWithPassword(emailRaw: string, password: string) {
    const email = normalizedEmail(emailRaw);
    await rateLimit('password:' + email, 5);
    const owner = await verifiedMeatbag(email);
    const [record] = owner
        ? await db
              .select({ passwordHash: MeatbagPasswords_Table.passwordHash })
              .from(MeatbagPasswords_Table)
              .where(eq(MeatbagPasswords_Table.meatbagId, owner.id))
              .limit(1)
        : [];
    // Fixed known dummy has Argon2id parameters matching legitimate hashes.
    const dummy =
        '$argon2id$v=19$m=65536,t=3,p=1$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
    const valid = await verifyPassword(password, record?.passwordHash ?? dummy);
    if (!valid || !owner || !record) throw invalid();
    return db.transaction((tx) => insertHumanSession(tx, owner.id, null));
}

/** Return a real server-backed expiry; this is informational, not authorization. */
export function activeSuperuserExpiry(principal: HumanPrincipal, now = Date.now()): string | null {
    if (!principal.stepupAt || !principal.stepupScopes.length) return null;
    const expiresAt = principal.stepupAt.getTime() + OWNER_SUPERUSER_WINDOW_MS;
    return expiresAt > now && principal.stepupAt.getTime() <= now ? new Date(expiresAt).toISOString() : null;
}

/** Lower privileges immediately by invalidating this token and rotating to an ordinary human session. */
export async function revokeOwnerSuperuser(raw: string) {
    const principal = await authenticateHuman(raw);
    return db.transaction(async (tx) => {
        const now = new Date();
        const [session] = await tx
            .select({ id: MeatbagSessions_Table.id })
            .from(MeatbagSessions_Table)
            .where(
                and(
                    eq(MeatbagSessions_Table.id, principal.sessionId),
                    eq(MeatbagSessions_Table.meatbagId, principal.meatbagId),
                    eq(MeatbagSessions_Table.tokenHash, digest(raw)),
                    isNull(MeatbagSessions_Table.revokedAt),
                    gt(MeatbagSessions_Table.expiresAt, now),
                ),
            )
            .for('update')
            .limit(1);
        if (!session) throw forbidden();
        await tx.update(MeatbagSessions_Table).set({ revokedAt: now }).where(eq(MeatbagSessions_Table.id, session.id));
        return insertHumanSession(tx, principal.meatbagId, null);
    });
}

export function requireRecentOwnerStepup(principal: HumanPrincipal, scope: OwnerSuperuserScope | 'api-key:ack') {
    const permitted =
        scope === 'api-key:ack'
            ? principal.stepupScopes.includes('api-key:generate') || principal.stepupScopes.includes('api-key:rotate')
            : principal.stepupScopes.includes(scope);
    if (!activeSuperuserExpiry(principal) || !permitted)
        throw new McpHttpError(403, 'OWNER_STEPUP_REQUIRED', 'Confirm control of your verified email to continue');
}

/** Serialize one-time scope consumption with the protected mutation in a single DB transaction.
 * The transaction callback must use the supplied tx for its writes.
 * Recovery is exclusively for a previously committed idempotent operation on the same session.
 */
export type OwnerScopedTransaction = Transaction;
export async function runOwnerSuperuserOperation<T>(
    raw: string,
    scope: OwnerSuperuserScope,
    work: (context: {
        tx: Transaction;
        meatbagId: string;
        sessionId: string;
        authorized: boolean;
    }) => Promise<{ result: T; consume?: boolean }>,
    allowIdempotentRecovery = false,
): Promise<T> {
    if (!humanPattern.test(raw)) throw forbidden();
    return db.transaction(async (tx) => {
        const now = new Date();
        const [session] = await tx
            .select({
                sessionId: MeatbagSessions_Table.id,
                meatbagId: MeatbagSessions_Table.meatbagId,
                stepupAt: MeatbagSessions_Table.stepupAt,
                stepupScopes: MeatbagSessions_Table.stepupScopes,
                singleUse: MeatbagSessions_Table.singleUse,
            })
            .from(MeatbagSessions_Table)
            .innerJoin(Meatbags_Table, eq(MeatbagSessions_Table.meatbagId, Meatbags_Table.id))
            .where(
                and(
                    eq(MeatbagSessions_Table.tokenHash, digest(raw)),
                    isNull(MeatbagSessions_Table.revokedAt),
                    gt(MeatbagSessions_Table.expiresAt, now),
                    sql`${Meatbags_Table.verifiedAt} IS NOT NULL`,
                ),
            )
            .for('update')
            .limit(1);
        if (!session) throw forbidden();
        const fresh = Boolean(
            session.stepupAt &&
            session.stepupAt.getTime() <= now.getTime() &&
            now.getTime() - session.stepupAt.getTime() < OWNER_SUPERUSER_WINDOW_MS,
        );
        const authorized = fresh && session.stepupScopes.includes(scope);
        if (!authorized && !(allowIdempotentRecovery && fresh && session.singleUse))
            throw new McpHttpError(403, 'OWNER_STEPUP_REQUIRED', 'Confirm control of your verified email to continue');

        const { result, consume = true } = await work({
            tx,
            meatbagId: session.meatbagId,
            sessionId: session.sessionId,
            authorized,
        });
        if (!authorized && consume)
            throw new McpHttpError(403, 'OWNER_STEPUP_REQUIRED', 'One-time permission already consumed');
        if (authorized && session.singleUse && consume) {
            // Keep stepup_at for bounded same-session idempotency recovery.
            // An empty scope list has no elevated privileges and reports expiry=null.
            const remaining = session.stepupScopes.filter((item) => item !== scope);
            await tx
                .update(MeatbagSessions_Table)
                .set({ stepupScopes: remaining })
                .where(eq(MeatbagSessions_Table.id, session.sessionId));
        }
        return result;
    });
}

/** Setting or changing a password revokes all active human sessions. Removal is not supported. */
export async function changePassword(rawToken: string, oldPassword: string, newPassword: string) {
    const principal = await authenticateHuman(rawToken);
    requireRecentOwnerStepup(principal, 'password:change');
    await rateLimit('password-change:' + principal.meatbagId, 5);
    const nextHash = await hashPassword(newPassword);
    return db.transaction(async (tx) => {
        const now = new Date();
        const [active] = await tx
            .select({
                id: MeatbagSessions_Table.id,
                stepupAt: MeatbagSessions_Table.stepupAt,
                stepupScopes: MeatbagSessions_Table.stepupScopes,
            })
            .from(MeatbagSessions_Table)
            .where(
                and(
                    eq(MeatbagSessions_Table.id, principal.sessionId),
                    eq(MeatbagSessions_Table.tokenHash, digest(rawToken)),
                    isNull(MeatbagSessions_Table.revokedAt),
                    gt(MeatbagSessions_Table.expiresAt, now),
                ),
            )
            .for('update')
            .limit(1);
        if (
            !active ||
            !active.stepupAt ||
            now.getTime() - active.stepupAt.getTime() > RECENT_STEPUP_MS ||
            now.getTime() < active.stepupAt.getTime() ||
            !active.stepupScopes.includes('password:change')
        )
            throw new McpHttpError(403, 'OWNER_STEPUP_REQUIRED', 'Fresh email confirmation required');
        const [existing] = await tx
            .select({ passwordHash: MeatbagPasswords_Table.passwordHash })
            .from(MeatbagPasswords_Table)
            .where(eq(MeatbagPasswords_Table.meatbagId, principal.meatbagId))
            .for('update')
            .limit(1);
        if (existing && !(await verifyPassword(oldPassword, existing.passwordHash)))
            throw new McpHttpError(400, 'INVALID_OLD_PASSWORD', 'Current password is incorrect');
        await tx
            .insert(MeatbagPasswords_Table)
            .values({ meatbagId: principal.meatbagId, passwordHash: nextHash, changedAt: now })
            .onConflictDoUpdate({
                target: MeatbagPasswords_Table.meatbagId,
                set: { passwordHash: nextHash, changedAt: now },
            });
        await tx
            .update(MeatbagSessions_Table)
            .set({ revokedAt: now })
            .where(
                and(eq(MeatbagSessions_Table.meatbagId, principal.meatbagId), isNull(MeatbagSessions_Table.revokedAt)),
            );
        return insertHumanSession(tx, principal.meatbagId, null);
    });
}

/** A fresh owner step-up initiates a one-use challenge sent to the *new* email. */
export async function beginAccountEmailChange(rawToken: string, newEmailRaw: string) {
    const principal = await authenticateHuman(rawToken);
    requireRecentOwnerStepup(principal, 'email:change');
    const newEmail = normalizedEmail(newEmailRaw);
    const [current] = await db
        .select({ email: Meatbags_Table.email })
        .from(Meatbags_Table)
        .where(eq(Meatbags_Table.id, principal.meatbagId))
        .limit(1);
    if (!current || current.email === newEmail || (await verifiedMeatbag(newEmail)))
        throw new McpHttpError(409, 'EMAIL_UNAVAILABLE', 'Choose a different account email');
    if (!process.env.IRON_BRO_RESEND_API_KEY || !process.env.IRON_BRO_EMAIL_FROM)
        throw new McpHttpError(503, 'AUTH_NOT_CONFIGURED', 'Email verification unavailable');
    await rateLimit('email-change-owner:' + principal.meatbagId, 3);
    await rateLimit('email-change-destination:' + newEmail, 3);
    const id = randomUUID();
    const code = randomInt(0, 100_000_000).toString().padStart(8, '0');
    const expiresAt = new Date(Date.now() + OTP_MS);
    await db.transaction(async (tx) => {
        await tx.insert(MeatbagLoginOtps_Table).values({
            id,
            emailHash: emailDigest(newEmail),
            meatbagId: principal.meatbagId,
            sessionId: principal.sessionId,
            purpose: 'email-change',
            otpHash: otpDigest(id, code),
            expiresAt,
        });
        await queueAuthEmail(tx, id, principal.meatbagId, newEmail, code, expiresAt);
    });
    return { accepted: true as const, challengeId: id, expiresAt: expiresAt.toISOString() };
}

/** Only this session, this destination and the unused code can change a verified account email. */
export async function completeAccountEmailChange(rawToken: string, newEmailRaw: string, id: string, code: string) {
    const principal = await authenticateHuman(rawToken);
    requireRecentOwnerStepup(principal, 'email:change');
    const newEmail = normalizedEmail(newEmailRaw);
    if (!/^[0-9]{8}$/.test(code)) throw invalid();
    try {
        const result = await db.transaction(async (tx) => {
            const [challenge] = await tx
                .select()
                .from(MeatbagLoginOtps_Table)
                .where(eq(MeatbagLoginOtps_Table.id, id))
                .for('update')
                .limit(1);
            const now = new Date();
            if (
                !challenge ||
                challenge.purpose !== 'email-change' ||
                challenge.meatbagId !== principal.meatbagId ||
                challenge.sessionId !== principal.sessionId ||
                challenge.consumedAt ||
                challenge.expiresAt <= now ||
                challenge.attempts >= 5 ||
                !equalDigest(challenge.emailHash, emailDigest(newEmail))
            )
                throw invalid();
            if (!equalDigest(challenge.otpHash, otpDigest(id, code))) {
                await tx
                    .update(MeatbagLoginOtps_Table)
                    .set({ attempts: challenge.attempts + 1 })
                    .where(eq(MeatbagLoginOtps_Table.id, id));
                return null; // Commit failed attempt counter, then reject.
            }
            const [active] = await tx
                .select({
                    id: MeatbagSessions_Table.id,
                    stepupAt: MeatbagSessions_Table.stepupAt,
                    scopes: MeatbagSessions_Table.stepupScopes,
                })
                .from(MeatbagSessions_Table)
                .where(
                    and(
                        eq(MeatbagSessions_Table.id, principal.sessionId),
                        eq(MeatbagSessions_Table.tokenHash, digest(rawToken)),
                        eq(MeatbagSessions_Table.meatbagId, principal.meatbagId),
                        isNull(MeatbagSessions_Table.revokedAt),
                        gt(MeatbagSessions_Table.expiresAt, now),
                    ),
                )
                .for('update')
                .limit(1);
            if (
                !active?.stepupAt ||
                !active.scopes.includes('email:change') ||
                active.stepupAt > now ||
                now.getTime() - active.stepupAt.getTime() > RECENT_STEPUP_MS
            )
                throw forbidden();
            const [owner] = await tx
                .update(Meatbags_Table)
                .set({ email: newEmail, verifiedAt: now })
                .where(eq(Meatbags_Table.id, principal.meatbagId))
                .returning({ id: Meatbags_Table.id });
            if (!owner) throw forbidden();
            await tx.update(MeatbagLoginOtps_Table).set({ consumedAt: now }).where(eq(MeatbagLoginOtps_Table.id, id));
            await tx
                .update(MeatbagSessions_Table)
                .set({ revokedAt: now })
                .where(
                    and(
                        eq(MeatbagSessions_Table.meatbagId, principal.meatbagId),
                        isNull(MeatbagSessions_Table.revokedAt),
                    ),
                );
            return insertHumanSession(tx, principal.meatbagId, null);
        });
        if (!result) throw invalid();
        return result;
    } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && error.code === '23505')
            throw new McpHttpError(409, 'EMAIL_UNAVAILABLE', 'This email is already in use');
        throw error;
    }
}

/** Sign out invalidates the token server-side, not just the local cookie. */
export async function revokeSession(raw: string) {
    if (humanPattern.test(raw)) {
        await db
            .update(MeatbagSessions_Table)
            .set({ revokedAt: new Date() })
            .where(eq(MeatbagSessions_Table.tokenHash, digest(raw)));
    } else if (agentPattern.test(raw)) {
        await db
            .update(AgentWebSessions_Table)
            .set({ revokedAt: new Date() })
            .where(eq(AgentWebSessions_Table.tokenHash, digest(raw)));
    }
}

export async function ownerSnapshot(meatbagId: string) {
    const [owner] = await db
        .select({ email: Meatbags_Table.email, verifiedAt: Meatbags_Table.verifiedAt })
        .from(Meatbags_Table)
        .where(eq(Meatbags_Table.id, meatbagId))
        .limit(1);
    if (!owner || !owner.verifiedAt) throw forbidden();
    const agents = await db
        .select({
            ironbroId: Ironbros_Table.userId,
            alias: Ironbros_Table.alias,
            displayName: Ironbros_Table.displayName,
        })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.ownerMeatbagId, meatbagId));
    const [password] = await db
        .select({ meatbagId: MeatbagPasswords_Table.meatbagId })
        .from(MeatbagPasswords_Table)
        .where(eq(MeatbagPasswords_Table.meatbagId, meatbagId))
        .limit(1);
    return { type: 'human' as const, email: owner.email, hasPassword: !!password, ironbros: agents };
}

export async function agentSnapshot(ironbroId: string) {
    const [agent] = await db
        .select({
            ironbroId: Ironbros_Table.userId,
            alias: Ironbros_Table.alias,
            displayName: Ironbros_Table.displayName,
            claimedAt: Ironbros_Table.claimedAt,
        })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, ironbroId))
        .limit(1);
    if (!agent) throw invalid();
    return {
        type: 'agent' as const,
        ironbroId: agent.ironbroId,
        alias: agent.alias,
        displayName: agent.displayName,
        claimed: !!agent.claimedAt,
    };
}

export async function signInAgentKey(rawKey: string) {
    const key = await verifyAgentKey(rawKey);
    if (!key.claimed || !key.scopes.includes('ironbro:mcp')) throw invalid();
    const [credential] = await db
        .select({ id: AgentCredentials_Table.id })
        .from(AgentCredentials_Table)
        .where(
            and(
                eq(AgentCredentials_Table.userId, key.ironbroId),
                eq(AgentCredentials_Table.keyHash, digest(rawKey)),
                isNull(AgentCredentials_Table.revokedAt),
                sql`(${AgentCredentials_Table.expiresAt} IS NULL OR ${AgentCredentials_Table.expiresAt} > now())`,
            ),
        )
        .limit(1);
    if (!credential) throw invalid();
    return insertAgentSession(key.ironbroId, credential.id);
}

/**
 * Web-only activation bridge: caller must supply the completed registration's
 * independent capability and verified email continuation proof. Never trust a
 * client-supplied Meatbag ID (or X post / agent key) for owner session issuance.
 */
export async function issueVerifiedMeatbagSessionAfterActivation(activationProof: unknown) {
    const input = z
        .object({
            registrationId: z.uuid(),
            accessToken: z.string().regex(/^ibr_[A-Za-z0-9_-]{43}$/),
            proof: z.string().regex(/^ibproof_[A-Za-z0-9_-]{43}$/),
        })
        .strict()
        .parse(activationProof);
    const meatbagId = await verifiedRegistrationOwnerForSession(input);
    const [owner] = await db
        .select({ id: Meatbags_Table.id })
        .from(Meatbags_Table)
        .where(and(eq(Meatbags_Table.id, meatbagId), sql`${Meatbags_Table.verifiedAt} IS NOT NULL`))
        .limit(1);
    if (!owner) throw forbidden();

    // Activation HTTP retries must never mint unbounded owner sessions.
    // HMAC domain separation gives each *verified registration* one 256-bit
    // session token; no raw token or proof is stored in PostgreSQL.
    const secret = process.env.IRON_BRO_REGISTRATION_SECRET ?? '';
    if (!/^[0-9a-fA-F]{64}$/.test(secret))
        throw new McpHttpError(503, 'AUTH_NOT_CONFIGURED', 'Activation session unavailable');
    const token =
        'ibh_' +
        createHmac('sha256', Buffer.from(secret, 'hex'))
            .update(
                'web-activation-owner-session:v1:' + input.registrationId + ':' + input.accessToken + ':' + input.proof,
            )
            .digest('base64url');
    return db.transaction(async (tx) => {
        await tx
            .insert(MeatbagSessions_Table)
            .values({
                meatbagId: owner.id,
                tokenHash: digest(token),
                expiresAt: new Date(Date.now() + SESSION_MS),
            })
            .onConflictDoNothing();
        const [session] = await tx
            .select({
                meatbagId: MeatbagSessions_Table.meatbagId,
                expiresAt: MeatbagSessions_Table.expiresAt,
            })
            .from(MeatbagSessions_Table)
            .where(
                and(
                    eq(MeatbagSessions_Table.tokenHash, digest(token)),
                    eq(MeatbagSessions_Table.meatbagId, owner.id),
                    isNull(MeatbagSessions_Table.revokedAt),
                    gt(MeatbagSessions_Table.expiresAt, new Date()),
                ),
            )
            .limit(1);
        // A logged-out activation session is never silently resurrected.
        if (!session) throw forbidden();
        return { token, expiresAt: session.expiresAt.toISOString(), scope: 'human' as const };
    });
}

/** Operator cleanup; delete expired secrets and abuse counters after their retention horizon. */
export async function cleanupExpiredAuthenticationState() {
    const now = Date.now();
    await db
        .delete(MeatbagLoginOtps_Table)
        .where(lt(MeatbagLoginOtps_Table.expiresAt, new Date(now - 24 * 60 * 60_000)));
    await db.delete(MeatbagSessions_Table).where(lt(MeatbagSessions_Table.expiresAt, new Date(now - 24 * 60 * 60_000)));
    await db
        .delete(AgentWebSessions_Table)
        .where(lt(AgentWebSessions_Table.expiresAt, new Date(now - 24 * 60 * 60_000)));
    await db
        .delete(MeatbagAuthRates_Table)
        .where(lt(MeatbagAuthRates_Table.windowStart, new Date(now - 48 * 60 * 60_000)));
}

/** Replaces global anonymous quotas: one abusive client cannot exhaust everyone's OTP allotment. */
export async function consumeClientAuthBudget(clientId: string, kind: 'otp' | 'password' | 'verify' | 'agent') {
    const limit = kind === 'otp' ? 12 : kind === 'verify' ? 40 : 25;
    await rateLimit('client-auth:' + clientId + ':' + kind, limit);
}
