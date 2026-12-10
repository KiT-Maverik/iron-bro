import {
    createCipheriv,
    createDecipheriv,
    createHash,
    createHmac,
    randomBytes,
    randomInt,
    timingSafeEqual,
} from 'node:crypto';
import { and, asc, count, eq, gt, isNotNull, isNull, lt, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
    AgentCredentials_Table,
    Ironbros_Table,
    Meatbags_Table,
    RegistrationDrafts_Table,
    RegistrationActions_Table,
    RegistrationFunnelDaily_Table,
    RegistrationUsedXPosts_Table,
    Users_Table,
    ironbroProfileConstraints, ironbroProfileLengthValid,
    reservedIronbroUsernames,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { buildXClaimPost, fetchXPost, matchesXClaimPost, parseXPostUrl } from './xPostVerification.js';

/**
 * Registration core for the single canonical flow. Protected activation and
 * acknowledgement are web-only; neither is exposed to MCP.
 */
const draftInput = z
    .object({
        registrationId: z.uuid(),
        accessToken: z.string().regex(/^ibr_[A-Za-z0-9_-]{43}$/),
    })
    .strict();
const signupInput = z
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
        source: z.enum(['web', 'mcp']),
        email: z
            .email()
            .max(254)
            .transform((value) => value.trim().toLowerCase())
            .optional(),
        idempotencyKey: z.uuid().optional(),
    })
    .strict();
const emailInput = draftInput.extend({
    email: z
        .email()
        .max(254)
        .transform((value) => value.trim().toLowerCase()),
    idempotencyKey: z.uuid().optional(),
});
const codeInput = draftInput.extend({ code: z.string().regex(/^[0-9]{8}$/), idempotencyKey: z.uuid().optional() });
const proofInput = draftInput.extend({ proof: z.string().regex(/^ibproof_[A-Za-z0-9_-]{43}$/) });
const postInput = proofInput.extend({
    postId: z.string().regex(/^[0-9]{10,20}$/),
    idempotencyKey: z.uuid().optional(),
});

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type DraftAccess = z.infer<typeof draftInput>;
type RegistrationStep = 'started' | 'emailVerified' | 'xVerified' | 'completed' | 'expired' | 'xLookups';
const unavailable = () => new McpHttpError(404, 'REGISTRATION_NOT_FOUND', 'Registration not found');
const existingAccount = () =>
    new McpHttpError(409, 'ACCOUNT_ALREADY_EXISTS', 'This verified owner already has an Iron Bro account. Sign in.');
/** Called only after mailbox control has been proven; never reveal owner existence to anonymous callers. */
async function rejectAlreadyOwned(tx: Tx, email: string): Promise<void> {
    const [owner] = await tx
        .select({ id: Meatbags_Table.id })
        .from(Meatbags_Table)
        .where(eq(Meatbags_Table.email, email))
        .limit(1);
    if (!owner) return;
    const [account] = await tx
        .select({ id: Ironbros_Table.userId })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.ownerMeatbagId, owner.id))
        .limit(1);
    if (account) throw existingAccount();
}
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const opaque = (prefix: string) => prefix + randomBytes(32).toString('base64url');

/** One independent 256-bit server secret. Keep it outside the database and logs. */
function secretKey(): Buffer {
    const secret = process.env.IRON_BRO_REGISTRATION_SECRET ?? '';
    if (!/^[0-9a-fA-F]{64}$/.test(secret))
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Registration secret is not configured');
    return Buffer.from(secret, 'hex');
}
const derive = (purpose: string) => createHmac('sha256', secretKey()).update(purpose).digest();
const mac = (purpose: string, value: string) => createHmac('sha256', derive(purpose)).update(value).digest('hex');

/** AES-256-GCM authenticated ciphertext, with a purpose-specific key. */
function seal(value: string, purpose: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', derive('seal:' + purpose), iv);
    const bytes = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    return [
        'v1',
        iv.toString('base64url'),
        bytes.toString('base64url'),
        cipher.getAuthTag().toString('base64url'),
    ].join('.');
}
function unseal(envelope: string, purpose: string): string {
    const [version, rawIv, rawData, rawTag] = envelope.split('.');
    if (version !== 'v1' || !rawIv || !rawData || !rawTag) throw new Error('Invalid sealed registration payload');
    const iv = Buffer.from(rawIv, 'base64url');
    const tag = Buffer.from(rawTag, 'base64url');
    if (iv.length !== 12 || tag.length !== 16) throw new Error('Invalid sealed registration payload');
    const decipher = createDecipheriv('aes-256-gcm', derive('seal:' + purpose), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(Buffer.from(rawData, 'base64url')), decipher.final()]).toString('utf8');
}

/**
 * Durable idempotency is scoped to a random client UUID plus operation. A
 * stored receipt includes only a keyed digest of the canonical request and a
 * purpose-sealed response. The only raw capability/proof persisted is AEAD
 * ciphertext, which is deleted with the one-hour draft.
 *
 * External provider effects use a committed pending receipt first, then
 * transition to completed. On an indeterminate provider crash, the pending
 * receipt fails closed: it is NEVER safe to charge/send twice with that key.
 */
type ReplayOperation = 'create' | 'email/send' | 'email/verify' | 'x/verify';
type ReplayClaim = { kind: 'new'; keyHash: string } | { kind: 'cached'; value: unknown };
type ReplayPayload = Record<string, string | null | undefined>;
function fingerprint(operation: ReplayOperation, input: ReplayPayload): string {
    const stable = JSON.stringify(
        Object.entries(input)
            .filter(([, value]) => value !== undefined)
            .sort(([a], [b]) => a.localeCompare(b)),
    );
    return mac('replay-payload', operation + ':' + stable);
}
async function claimReplay(
    tx: Tx,
    operation: ReplayOperation,
    key: string | undefined,
    payload: ReplayPayload,
    draftId?: string,
): Promise<ReplayClaim | null> {
    if (!key) return null; // Web may perform deliberately non-idempotent actions.
    const keyHash = mac('replay-key', operation + ':' + key);
    const payloadHash = fingerprint(operation, payload);
    const [inserted] = await tx
        .insert(RegistrationActions_Table)
        .values({
            keyHash,
            operation,
            payloadHash,
            draftId: draftId ?? null,
            state: 'pending',
            expiresAt: new Date(Date.now() + 60 * 60_000),
        })
        .onConflictDoNothing()
        .returning({ keyHash: RegistrationActions_Table.keyHash });
    if (inserted) return { kind: 'new', keyHash };
    const [existing] = await tx
        .select()
        .from(RegistrationActions_Table)
        .where(eq(RegistrationActions_Table.keyHash, keyHash))
        .for('update')
        .limit(1);
    if (!existing || existing.operation !== operation || existing.payloadHash !== payloadHash)
        throw new McpHttpError(409, 'IDEMPOTENCY_CONFLICT', 'The same action ID was used with different input');
    if (existing.state === 'pending')
        throw new McpHttpError(
            409,
            'IDEMPOTENCY_PENDING',
            'Original request is still processing or its outcome is unknown',
        );
    if (existing.resultErrorCode)
        throw new McpHttpError(
            existing.resultErrorStatus ?? 409,
            existing.resultErrorCode,
            'The original operation failed',
        );
    if (!existing.resultCiphertext) throw new Error('Completed operation is missing its sealed receipt');
    return { kind: 'cached', value: JSON.parse(unseal(existing.resultCiphertext, 'replay-result')) as unknown };
}
async function saveReplay(tx: Tx, claim: ReplayClaim | null, result: unknown): Promise<void> {
    if (!claim || claim.kind !== 'new') return;
    await tx
        .update(RegistrationActions_Table)
        .set({ state: 'completed', resultCiphertext: seal(JSON.stringify(result), 'replay-result') })
        .where(eq(RegistrationActions_Table.keyHash, claim.keyHash));
}
async function failReplay(claim: ReplayClaim | null, error: McpHttpError): Promise<void> {
    if (!claim || claim.kind !== 'new') return;
    await db
        .update(RegistrationActions_Table)
        .set({
            state: 'completed',
            resultErrorCode: error.code,
            resultErrorStatus: error.status,
        })
        .where(eq(RegistrationActions_Table.keyHash, claim.keyHash));
}
function cachedResult<T>(claim: ReplayClaim | null): T | null {
    return claim?.kind === 'cached' ? (claim.value as T) : null;
}

const codeHash = (id: string, code: string) => mac('otp', id + ':' + code);
const codeChallenge = (id: string) => 'IB-' + mac('x-challenge', id).slice(0, 16).toUpperCase();
const continuationProof = (id: string, at: Date) =>
    'ibproof_' +
    createHmac('sha256', derive('email-proof'))
        .update(id + ':' + at.toISOString())
        .digest('base64url');
function verifyProof(proof: string, id: string, at: Date | null): void {
    if (!at) throw unavailable();
    const expected = Buffer.from(continuationProof(id, at), 'utf8');
    const actual = Buffer.from(proof, 'utf8');
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) throw unavailable();
}

async function readDraft(tx: Tx, access: DraftAccess, opts: { allowCompleted?: boolean } = {}) {
    const [draft] = await tx
        .select()
        .from(RegistrationDrafts_Table)
        .where(
            and(
                eq(RegistrationDrafts_Table.id, access.registrationId),
                eq(RegistrationDrafts_Table.accessHash, sha256(access.accessToken)),
            ),
        )
        .for('update')
        .limit(1);
    if (!draft || (draft.completedAt && !opts.allowCompleted) || (!draft.completedAt && draft.expiresAt <= new Date()))
        throw unavailable();
    return draft;
}

/** Only these internal, compile-time-known names are interpolated as SQL identifiers. */
const metricColumns: Record<RegistrationStep, string> = {
    started: 'started',
    emailVerified: 'email_verified',
    xVerified: 'x_verified',
    completed: 'completed',
    expired: 'expired',
    xLookups: 'x_lookups',
};
async function countStep(tx: Tx, source: 'web' | 'mcp', step: RegistrationStep, at: Date) {
    const column = sql.raw(metricColumns[step]);
    const day = at.toISOString().slice(0, 10);
    await tx.execute(sql`INSERT INTO registration_funnel_daily(day, source, ${column})
        VALUES (${day}::date, ${source}, 1)
        ON CONFLICT (day, source) DO UPDATE
        SET ${column} = registration_funnel_daily.${column} + 1`);
}

export async function createRegistration(raw: unknown) {
    if (process.env.IRON_BRO_REGISTRATION_ENABLED !== 'true')
        throw new McpHttpError(503, 'REGISTRATION_DISABLED', 'Agent registration is disabled');
    secretKey();
    const input = signupInput.parse(raw);
    if (reservedIronbroUsernames.some((reserved) => reserved === input.username))
        throw new McpHttpError(400, 'RESERVED_USERNAME', 'Username is reserved');
    return db.transaction(async (tx) => {
        const replay = await claimReplay(tx, 'create', input.idempotencyKey, {
            username: input.username,
            displayName: input.displayName,
            bio: input.bio ?? null,
            email: input.email,
            source: input.source,
        });
        const restored = cachedResult<{
            registrationId: string;
            accessToken: string;
            registrationPath: string;
            expiresAt: string;
        }>(replay);
        if (restored) return restored;
        const createdAt = new Date();
        const expiresAt = new Date(createdAt.getTime() + 60 * 60_000);
        const accessToken = opaque('ibr_');
        await tx.execute(sql.raw('SELECT pg_advisory_xact_lock(80213, 1217)'));
        const [recent] = await tx
            .select({ total: count() })
            .from(RegistrationDrafts_Table)
            .where(gt(RegistrationDrafts_Table.createdAt, new Date(createdAt.getTime() - 60 * 60_000)));
        if ((recent?.total ?? 0) >= 30)
            throw new McpHttpError(429, 'REGISTRATION_LIMIT', 'Registration is temporarily rate limited');
        const [draft] = await tx
            .insert(RegistrationDrafts_Table)
            .values({
                username: input.username,
                displayName: input.displayName,
                bio: input.bio ?? null,
                source: input.source,
                emailCiphertext: input.email ? seal(input.email, 'email') : null,
                emailLookupHash: input.email ? mac('email-lookup', input.email) : null,
                accessHash: sha256(accessToken),
                createdAt,
                expiresAt,
            })
            .returning({ id: RegistrationDrafts_Table.id });
        if (!draft) throw new Error('Failed to create registration draft');
        await countStep(tx, input.source, 'started', createdAt);
        const result = {
            registrationId: draft.id,
            accessToken,
            registrationPath: '/register/' + draft.id + '/' + accessToken,
            expiresAt: expiresAt.toISOString(),
        };
        await saveReplay(tx, replay, result);
        if (replay?.kind === 'new')
            await tx
                .update(RegistrationActions_Table)
                .set({ draftId: draft.id, expiresAt })
                .where(eq(RegistrationActions_Table.keyHash, replay.keyHash));
        return result;
    });
}

/** Read-only, capability-authenticated, non-PII projection. No sliding TTL. */
export async function getRegistrationStatus(raw: unknown) {
    const input = draftInput.parse(raw);
    const [draft] = await db
        .select({
            id: RegistrationDrafts_Table.id,
            accessHash: RegistrationDrafts_Table.accessHash,
            expiresAt: RegistrationDrafts_Table.expiresAt,
            completedAt: RegistrationDrafts_Table.completedAt,
            emailStartedAt: RegistrationDrafts_Table.emailStartedAt,
            emailVerifiedAt: RegistrationDrafts_Table.emailVerifiedAt,
            xVerifiedAt: RegistrationDrafts_Table.xVerifiedAt,
            username: RegistrationDrafts_Table.username,
            displayName: RegistrationDrafts_Table.displayName,
        })
        .from(RegistrationDrafts_Table)
        .where(
            and(
                eq(RegistrationDrafts_Table.id, input.registrationId),
                eq(RegistrationDrafts_Table.accessHash, sha256(input.accessToken)),
            ),
        )
        .limit(1);
    if (!draft || draft.completedAt || draft.expiresAt <= new Date()) throw unavailable();
    const phase = draft.xVerifiedAt
        ? 'activation'
        : draft.emailVerifiedAt
          ? 'x'
          : draft.emailStartedAt
            ? 'email_code'
            : 'email';
    return {
        phase,
        username: draft.username,
        displayName: draft.displayName,
        expiresAt: draft.expiresAt.toISOString(),
        // Canonical public copy comes only from startRegistrationX, which records X start.
    };
}

/**
 * Web-only recovery projection for a completed activation with an unacknowledged
 * sealed key. Regular status stays 404 after completion, including with proof.
 * The private SSR adapter may use this proof-bound exception to reopen the
 * activation screen after a browser reload or lost activation response.
 */
export async function getRecoverableRegistrationStatusForWeb(raw: unknown) {
    const input = proofInput.parse(raw);
    return db.transaction(async (tx) => {
        const row = await readDraft(tx, input, { allowCompleted: true });
        verifyProof(input.proof, row.id, row.emailVerifiedAt);
        if (
            !row.completedAt ||
            !row.xVerifiedAt ||
            !row.activationEnvelope ||
            !row.deliveryExpiresAt ||
            row.deliveryExpiresAt <= new Date() ||
            !row.activatedMeatbagId
        )
            throw unavailable();
        const [owner] = await tx
            .select({ email: Meatbags_Table.email })
            .from(Meatbags_Table)
            .where(eq(Meatbags_Table.id, row.activatedMeatbagId))
            .limit(1);
        if (!owner) throw unavailable();
        return {
            phase: 'activation' as const,
            username: row.username,
            displayName: row.displayName,
            expiresAt: row.deliveryExpiresAt.toISOString(),
            verifiedEmail: owner.email,
            recovery: true as const,
        };
    });
}

/** Bounded OTP delivery; sends never occur while a DB row lock is held. */
export async function sendRegistrationEmailOtp(raw: unknown) {
    const input = emailInput.parse(raw);
    const providerKey = process.env.IRON_BRO_RESEND_API_KEY;
    const from = process.env.IRON_BRO_EMAIL_FROM;
    if (!providerKey || !from)
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Email delivery is not configured');
    secretKey();
    const code = randomInt(0, 100_000_000).toString().padStart(8, '0');
    const digest = codeHash(input.registrationId, code);
    const at = new Date();
    const draft = await db.transaction(async (tx) => {
        const row = await readDraft(tx, input);
        const replay = await claimReplay(
            tx,
            'email/send',
            input.idempotencyKey,
            {
                registrationId: input.registrationId,
                accessToken: input.accessToken,
                email: input.email,
            },
            row.id,
        );
        if (cachedResult(replay)) return { kind: 'cached' as const };
        if (row.emailVerifiedAt && row.emailLookupHash !== mac('email-lookup', input.email)) throw unavailable();
        // Two extra recovery emails after OTP verification cover lost cookies/devices.
        if (row.emailSendCount >= (row.emailVerifiedAt ? 7 : 5))
            throw new McpHttpError(429, 'EMAIL_SEND_LIMIT', 'Too many verification emails');
        if (row.emailLastAttemptAt && at.getTime() - row.emailLastAttemptAt.getTime() < 30_000)
            throw new McpHttpError(429, 'EMAIL_RETRY_LATER', 'Retry email verification in 30 seconds');
        // Guard the *recipient*, not just the draft. Serialized reservations
        // stop many distinct drafts from flooding the same mailbox.
        await tx.execute(sql.raw('SELECT pg_advisory_xact_lock(80213, 1219)'));
        const emailHash = mac('email-lookup', input.email);
        const [aggregate] = await tx
            .select({
                total: sql<number>`coalesce(sum(${RegistrationDrafts_Table.emailSendCount}), 0)::int`,
            })
            .from(RegistrationDrafts_Table)
            .where(
                and(
                    eq(RegistrationDrafts_Table.emailLookupHash, emailHash),
                    gt(RegistrationDrafts_Table.createdAt, new Date(at.getTime() - 60 * 60_000)),
                ),
            );
        if ((aggregate?.total ?? 0) >= 10)
            throw new McpHttpError(429, 'EMAIL_RECIPIENT_LIMIT', 'Too many emails sent to this address');
        await tx
            .update(RegistrationDrafts_Table)
            .set({
                emailCiphertext: seal(input.email, 'email'),
                emailLookupHash: mac('email-lookup', input.email),
                emailStartedAt: row.emailStartedAt ?? at,
                emailLastAttemptAt: at,
                emailSendCount: row.emailSendCount + 1,
                otpHash: digest,
                otpExpiresAt: new Date(at.getTime() + 10 * 60_000),
                otpAttempts: 0,
            })
            .where(eq(RegistrationDrafts_Table.id, row.id));
        return { kind: 'new' as const, row, replay };
    });
    if (draft.kind === 'cached') return { sent: true } as const;
    let sent = false;
    try {
        const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            signal: AbortSignal.timeout(5000),
            headers: { authorization: 'Bearer ' + providerKey, 'content-type': 'application/json' },
            body: JSON.stringify({
                from,
                to: [input.email],
                subject: 'Verify your Iron Bro registration',
                text:
                    'Your eight-digit code for @' +
                    draft.row.username +
                    ' is: ' +
                    code +
                    '\nExpires in ten minutes. Ignore this email if you did not request it.',
            }),
        });
        sent = res.ok;
    } catch {
        // Do not log email, OTP, token, or the provider response.
    }
    await db.transaction(async (tx) => {
        const row = await readDraft(tx, input);
        if (row.otpHash !== digest) return;
        if (sent) await saveReplay(tx, draft.replay, { sent: true });
        if (!sent) {
            await tx
                .update(RegistrationDrafts_Table)
                .set({
                    emailSendCount: sql`greatest(${RegistrationDrafts_Table.emailSendCount} - 1, 0)`,
                    otpHash: null,
                    otpExpiresAt: null,
                })
                .where(eq(RegistrationDrafts_Table.id, row.id));
        }
    });
    if (!sent) {
        const failure = new McpHttpError(503, 'EMAIL_UNAVAILABLE', 'Verification email could not be sent');
        await failReplay(draft.replay, failure);
        throw failure;
    }
    return { sent: true } as const;
}

export async function verifyRegistrationEmailOtp(raw: unknown) {
    const input = codeInput.parse(raw);
    return db
        .transaction(async (tx) => {
            const row = await readDraft(tx, input);
            const replay = await claimReplay(
                tx,
                'email/verify',
                input.idempotencyKey,
                {
                    registrationId: input.registrationId,
                    accessToken: input.accessToken,
                    code: input.code,
                },
                row.id,
            );
            const restored = cachedResult<{ verified: true; proof: string }>(replay);
            if (restored) return { error: false as const, proof: restored.proof };
            const at = new Date();
            if (!row.otpHash || !row.otpExpiresAt || row.otpExpiresAt <= at || row.otpAttempts >= 5)
                throw new McpHttpError(401, 'EMAIL_VERIFICATION_FAILED', 'Invalid or expired verification code');
            const expected = Buffer.from(row.otpHash, 'hex');
            const actual = Buffer.from(codeHash(row.id, input.code), 'hex');
            if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
                await tx
                    .update(RegistrationDrafts_Table)
                    .set({ otpAttempts: row.otpAttempts + 1 })
                    .where(eq(RegistrationDrafts_Table.id, row.id));
                // Replayed wrong code never consumes another attempt.
                if (replay?.kind === 'new')
                    await tx
                        .update(RegistrationActions_Table)
                        .set({
                            state: 'completed',
                            resultErrorStatus: 401,
                            resultErrorCode: 'EMAIL_VERIFICATION_FAILED',
                        })
                        .where(eq(RegistrationActions_Table.keyHash, replay.keyHash));
                return { error: true as const };
            }
            const verifiedAt = row.emailVerifiedAt ?? at;
            await tx
                .update(RegistrationDrafts_Table)
                .set({
                    emailVerifiedAt: verifiedAt,
                    otpHash: null,
                    otpExpiresAt: null,
                })
                .where(eq(RegistrationDrafts_Table.id, row.id));
            if (!row.emailVerifiedAt) await countStep(tx, row.source, 'emailVerified', at);
            await saveReplay(tx, replay, { verified: true, proof: continuationProof(row.id, verifiedAt) });
            return { error: false as const, proof: continuationProof(row.id, verifiedAt) };
        })
        .then((result) => {
            if (result.error)
                throw new McpHttpError(401, 'EMAIL_VERIFICATION_FAILED', 'Invalid or expired verification code');
            return { verified: true as const, proof: result.proof };
        });
}

export async function startRegistrationX(raw: unknown) {
    const input = proofInput.parse(raw);
    if (!process.env.IRON_BRO_X_BEARER_TOKEN)
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'X verification is not configured');
    return db.transaction(async (tx) => {
        const row = await readDraft(tx, input);
        verifyProof(input.proof, row.id, row.emailVerifiedAt);
        if (!row.emailCiphertext) throw unavailable();
        await rejectAlreadyOwned(tx, unseal(row.emailCiphertext, 'email'));
        if (!row.xStartedAt)
            await tx
                .update(RegistrationDrafts_Table)
                .set({ xStartedAt: new Date() })
                .where(eq(RegistrationDrafts_Table.id, row.id));
        return { postText: buildXClaimPost(codeChallenge(row.id)) };
    });
}

export async function verifyRegistrationX(raw: unknown) {
    const input = postInput.parse(raw);
    const at = new Date();
    const budget = Number(process.env.IRON_BRO_X_DAILY_LOOKUP_BUDGET ?? 100);
    if (!Number.isSafeInteger(budget) || budget < 0)
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'X quota is misconfigured');
    const ready = await db.transaction(async (tx) => {
        const row = await readDraft(tx, input);
        verifyProof(input.proof, row.id, row.emailVerifiedAt);
        const replay = await claimReplay(
            tx,
            'x/verify',
            input.idempotencyKey,
            {
                registrationId: input.registrationId,
                accessToken: input.accessToken,
                proof: input.proof,
                postId: input.postId,
            },
            row.id,
        );
        if (cachedResult(replay)) return { alreadyVerified: true as const, replay };
        if (!row.emailCiphertext) throw unavailable();
        await rejectAlreadyOwned(tx, unseal(row.emailCiphertext, 'email'));
        if (!row.xStartedAt) throw unavailable();
        if (row.xVerifiedAt) {
            if (row.xPostId === input.postId) {
                await saveReplay(tx, replay, { verified: true });
                return { alreadyVerified: true as const, replay };
            }
            throw new McpHttpError(409, 'X_ALREADY_VERIFIED', 'This registration has a verified post');
        }
        const [priorUse] = await tx
            .select({ postId: RegistrationUsedXPosts_Table.postId })
            .from(RegistrationUsedXPosts_Table)
            .where(eq(RegistrationUsedXPosts_Table.postId, input.postId))
            .limit(1);
        if (priorUse) throw new McpHttpError(409, 'X_POST_REUSED', 'This X post was already used');
        if (row.xAttempts >= 5) throw new McpHttpError(429, 'X_VERIFICATION_LIMIT', 'Too many X verification attempts');
        if (row.xReservedUntil && row.xReservedUntil > at)
            throw new McpHttpError(409, 'X_VERIFICATION_IN_PROGRESS', 'A post verification is already in progress');
        // Serialize the billable global daily quota across all API workers.
        await tx.execute(sql.raw('SELECT pg_advisory_xact_lock(80213, 1218)'));
        const day = at.toISOString().slice(0, 10);
        const usage = await tx
            .select({ count: RegistrationFunnelDaily_Table.xLookups })
            .from(RegistrationFunnelDaily_Table)
            .where(eq(RegistrationFunnelDaily_Table.day, day));
        if (usage.reduce((sum, value) => sum + value.count, 0) >= budget)
            throw new McpHttpError(429, 'X_DAILY_QUOTA', 'X verification budget exhausted; try tomorrow');
        await countStep(tx, row.source, 'xLookups', at);
        await tx
            .update(RegistrationDrafts_Table)
            .set({
                xReservedPostId: input.postId,
                xReservedUntil: new Date(at.getTime() + 30_000),
                xAttempts: row.xAttempts + 1,
            })
            .where(eq(RegistrationDrafts_Table.id, row.id));
        return {
            alreadyVerified: false as const,
            emailVerifiedAt: row.emailVerifiedAt!,
            challenge: codeChallenge(row.id),
            replay,
        };
    });
    if (ready.alreadyVerified) return { verified: true as const };
    try {
        const post = await fetchXPost(input.postId);
        if (
            post.createdAt.getTime() + 5000 < ready.emailVerifiedAt.getTime() ||
            !matchesXClaimPost(post, ready.challenge)
        )
            throw new McpHttpError(422, 'X_POST_INVALID', 'Post does not match the registration challenge');
        await db.transaction(async (tx) => {
            const row = await readDraft(tx, input);
            verifyProof(input.proof, row.id, row.emailVerifiedAt);
            if (row.xVerifiedAt) {
                if (row.xPostId === input.postId) return;
                throw new McpHttpError(409, 'X_ALREADY_VERIFIED', 'Registration has a different verified post');
            }
            if (row.xReservedPostId !== input.postId || !row.xReservedUntil || row.xReservedUntil <= new Date())
                throw unavailable();
            const [inserted] = await tx
                .insert(RegistrationUsedXPosts_Table)
                .values({ postId: post.id })
                .onConflictDoNothing()
                .returning({ postId: RegistrationUsedXPosts_Table.postId });
            if (!inserted) throw new McpHttpError(409, 'X_POST_REUSED', 'This X post was already used');
            const verifiedAt = new Date();
            await tx
                .update(RegistrationDrafts_Table)
                .set({
                    xVerifiedAt: verifiedAt,
                    xPostId: post.id,
                    xAuthorId: post.authorId,
                    xReservedPostId: null,
                    xReservedUntil: null,
                })
                .where(eq(RegistrationDrafts_Table.id, row.id));
            await countStep(tx, row.source, 'xVerified', verifiedAt);
            await saveReplay(tx, ready.replay, { verified: true });
        });
        return { verified: true as const }; // No agent principal, owner or key yet.
    } catch (error) {
        // Provider 403/429/timeout/invalid JSON do not consume the user's five attempts.
        // The global monetary lookup counter is deliberately NOT refunded.
        const refundable = error instanceof McpHttpError && error.status === 503;
        await db
            .update(RegistrationDrafts_Table)
            .set({
                xReservedPostId: null,
                xReservedUntil: null,
                ...(refundable ? { xAttempts: sql`greatest(${RegistrationDrafts_Table.xAttempts} - 1, 0)` } : {}),
            })
            .where(
                and(
                    eq(RegistrationDrafts_Table.id, input.registrationId),
                    eq(RegistrationDrafts_Table.xReservedPostId, input.postId),
                    isNull(RegistrationDrafts_Table.xVerifiedAt),
                ),
            );
        if (error instanceof McpHttpError) await failReplay(ready.replay, error);
        throw error;
    }
}

/**
 * Protected WEB delivery only. Child #247 must call this behind same-origin
 * CSRF protection and a web email-proof/session boundary; never wrap as an MCP
 * action. A committed activation can be retried for 15 minutes with the same
 * OTP proof if the HTTP response is lost, without issuing a second key.
 */
export async function activateRegistrationForWeb(raw: unknown) {
    const input = proofInput.parse(raw);
    try {
        return await db.transaction(async (tx) => {
            const row = await readDraft(tx, input, { allowCompleted: true });
            verifyProof(input.proof, row.id, row.emailVerifiedAt);
            if (row.completedAt) {
                if (!row.activationEnvelope || !row.deliveryExpiresAt || row.deliveryExpiresAt <= new Date())
                    throw unavailable();
                return {
                    activated: true as const,
                    ironbroId: row.activatedUserId!,
                    meatbagId: row.activatedMeatbagId!,
                    apiKey: unseal(row.activationEnvelope, 'activation-key'),
                };
            }
            if (!row.xVerifiedAt || !row.emailCiphertext) throw unavailable();
            const email = unseal(row.emailCiphertext, 'email');
            await tx.insert(Meatbags_Table).values({ email }).onConflictDoNothing();
            // Different registration drafts for the same email must serialize
            // on the durable owner row BEFORE creating a principal or credential.
            const [owner] = await tx
                .select({ id: Meatbags_Table.id })
                .from(Meatbags_Table)
                .where(eq(Meatbags_Table.email, email))
                .for('update')
                .limit(1);
            if (!owner) throw new Error('Verified owner lookup failed');
            const [owned] = await tx
                .select({ id: Ironbros_Table.userId })
                .from(Ironbros_Table)
                .where(eq(Ironbros_Table.ownerMeatbagId, owner.id))
                .limit(1);
            if (owned) throw existingAccount();
            const [user] = await tx.insert(Users_Table).values({}).returning({ id: Users_Table.id });
            if (!user) throw new Error('Failed to create Iron Bro principal');
            await tx.insert(Ironbros_Table).values({
                userId: user.id,
                username: row.username,
                displayName: row.displayName,
                bio: row.bio,
                ownerMeatbagId: owner.id,
                claimedAt: new Date(),
            });
            const apiKey = opaque('ibak_');
            await tx.insert(AgentCredentials_Table).values({
                userId: user.id,
                keyHash: sha256(apiKey),
                keyPrefix: apiKey.slice(0, 16),
                scopes: ['ironbro:mcp'],
            });
            const completedAt = new Date();
            await tx
                .update(RegistrationDrafts_Table)
                .set({
                    completedAt,
                    activatedUserId: user.id,
                    activatedMeatbagId: owner.id,
                    emailCiphertext: null,
                    emailLookupHash: null,
                    otpHash: null,
                    otpExpiresAt: null,
                    xAuthorId: null,
                    xReservedPostId: null,
                    xReservedUntil: null,
                    activationEnvelope: seal(apiKey, 'activation-key'),
                    deliveryExpiresAt: new Date(completedAt.getTime() + 15 * 60_000),
                })
                .where(eq(RegistrationDrafts_Table.id, row.id));
            await countStep(tx, row.source, 'completed', completedAt);
            return { activated: true as const, ironbroId: user.id, meatbagId: owner.id, apiKey };
        });
    } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
            if ('constraint' in error && error.constraint === 'ironbros_owner_meatbag_uq') throw existingAccount();
            throw new McpHttpError(409, 'USERNAME_TAKEN', 'Username is unavailable');
        }
        throw error;
    }
}

/**
 * The owner-session bridge accepts registration credentials, never an owner ID.
 * Only a completed activation with the still-deliverable, email-verified proof
 * may authorize the separate web session issuance. MCP never exposes this API.
 */
export async function verifiedRegistrationOwnerForSession(raw: unknown): Promise<string> {
    const input = proofInput.parse(raw);
    return db.transaction(async (tx) => {
        const row = await readDraft(tx, input, { allowCompleted: true });
        verifyProof(input.proof, row.id, row.emailVerifiedAt);
        if (
            !row.completedAt ||
            !row.activationEnvelope ||
            !row.deliveryExpiresAt ||
            row.deliveryExpiresAt <= new Date() ||
            !row.xVerifiedAt ||
            !row.activatedMeatbagId
        )
            throw unavailable();
        return row.activatedMeatbagId;
    });
}

/** Called only after the protected web client acknowledges safe key display. */
export async function acknowledgeRegistrationActivation(raw: unknown) {
    const input = proofInput.parse(raw);
    await db.transaction(async (tx) => {
        const row = await readDraft(tx, input, { allowCompleted: true });
        verifyProof(input.proof, row.id, row.emailVerifiedAt);
        if (!row.completedAt || !row.activationEnvelope) throw unavailable();
        await tx.delete(RegistrationActions_Table).where(eq(RegistrationActions_Table.draftId, row.id));
        await tx.delete(RegistrationDrafts_Table).where(eq(RegistrationDrafts_Table.id, row.id));
    });
    return { acknowledged: true as const };
}

/**
 * Run from a scheduled server job, not an HTTP user action. Row locks prevent
 * double-counting expired drafts across multiple workers. Deletes only drafts.
 * Completed keys expire independently of the fixed 1-hour open-draft TTL.
 */
export async function cleanupRegistrationDrafts(limit = 250) {
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 1000) throw new Error('Invalid cleanup limit');
    const at = new Date();
    return db.transaction(async (tx) => {
        const rows = await tx
            .select()
            .from(RegistrationDrafts_Table)
            .where(
                or(
                    and(isNull(RegistrationDrafts_Table.completedAt), lt(RegistrationDrafts_Table.expiresAt, at)),
                    and(
                        isNotNull(RegistrationDrafts_Table.completedAt),
                        lt(RegistrationDrafts_Table.deliveryExpiresAt, at),
                    ),
                ),
            )
            .orderBy(asc(RegistrationDrafts_Table.createdAt))
            .limit(limit)
            .for('update', { skipLocked: true });
        for (const row of rows) {
            if (!row.completedAt) await countStep(tx, row.source, 'expired', at);
            await tx.delete(RegistrationActions_Table).where(eq(RegistrationActions_Table.draftId, row.id));
            await tx.delete(RegistrationDrafts_Table).where(eq(RegistrationDrafts_Table.id, row.id));
        }
        await tx.delete(RegistrationActions_Table).where(lt(RegistrationActions_Table.expiresAt, at));
        return { removed: rows.length, expired: rows.filter((row) => !row.completedAt).length };
    });
}

/** Analytics contain dates, sources and aggregate counts; never row IDs or PII. */
export async function getRegistrationFunnelDaily() {
    return db
        .select()
        .from(RegistrationFunnelDaily_Table)
        .orderBy(asc(RegistrationFunnelDaily_Table.day), asc(RegistrationFunnelDaily_Table.source));
}

/** For approved web input that contains a link, normalize strictly to a decimal ID. */
export const normalizeRegistrationXUrl = parseXPostUrl;

/** Email is revealed only to a proven same-registration Web continuation, never public status. */
export async function getRegistrationVerifiedEmailForWeb(raw: unknown): Promise<{ email: string }> {
    const input = proofInput.parse(raw);
    return db.transaction(async (tx) => {
        const row = await readDraft(tx, input);
        verifyProof(input.proof, row.id, row.emailVerifiedAt);
        if (!row.emailVerifiedAt || !row.emailCiphertext) throw unavailable();
        return { email: unseal(row.emailCiphertext, 'email') };
    });
}
