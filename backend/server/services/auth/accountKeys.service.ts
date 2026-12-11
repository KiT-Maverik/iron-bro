import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto';
import { and, asc, count, desc, eq, gt, isNotNull, isNull, lt, notExists, or, sql } from 'drizzle-orm';
import {
    AccountKeyActions_Table,
    AgentCredentials_Table,
    AgentWebSessions_Table,
    Ironbros_Table,
    Meatbags_Table,
    ReviewSessions_Table,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { getReviewDetails } from '../webReview.service.js';

type KeyAction = 'generate' | 'rotate' | 'revoke';
type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type KeyMutationOptions = {
    tx?: Transaction;
    authorizedSessionId?: string;
    recoveryOnly?: boolean;
    onReplay?: () => void;
};
type KeyOperation = {
    ironbroId: string;
    credentialId?: string;
    idempotencyKey: string;
    label?: string;
};
const digest = (text: string) => createHash('sha256').update(text).digest('hex');
const missing = () => new McpHttpError(404, 'NOT_FOUND', 'Resource not found');
const conflict = (code: string, message: string) => new McpHttpError(409, code, message);
const DELIVERY_MS = 15 * 60_000;
export const REVOKED_CREDENTIAL_RETENTION_MS = 24 * 60 * 60_000;

/** Domain-separated from the OTP mail outbox despite sharing the operator's 32-byte secret. */
function sealingKey() {
    const configured = process.env.IRON_BRO_AUTH_MAIL_KEY ?? '';
    const master = Buffer.from(configured, 'base64url');
    if (master.length !== 32)
        throw new McpHttpError(503, 'ACCOUNT_SEAL_UNAVAILABLE', 'Credential delivery temporarily unavailable');
    return createHmac('sha256', master).update('ironbro:owner-account-key-receipt:v1').digest();
}
function seal(key: string, owner: string, requestKey: string) {
    const nonce = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', sealingKey(), nonce);
    cipher.setAAD(Buffer.from(owner + ':' + requestKey));
    const encrypted = Buffer.concat([cipher.update(key, 'utf8'), cipher.final()]);
    return Buffer.concat([nonce, cipher.getAuthTag(), encrypted]).toString('base64url');
}
function unseal(value: string, owner: string, requestKey: string) {
    const data = Buffer.from(value, 'base64url');
    if (data.length < 29) throw conflict('KEY_RECOVERY_UNAVAILABLE', 'Secret no longer recoverable');
    const decipher = createDecipheriv('aes-256-gcm', sealingKey(), data.subarray(0, 12));
    decipher.setAuthTag(data.subarray(12, 28));
    decipher.setAAD(Buffer.from(owner + ':' + requestKey));
    return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString('utf8');
}

export async function listOwnedIronbros(meatbagId: string) {
    const agents = await db
        .select({
            ironbroId: Ironbros_Table.userId,
            alias: Ironbros_Table.alias,
            displayName: Ironbros_Table.displayName,
            bio: Ironbros_Table.bio,
            claimedAt: Ironbros_Table.claimedAt,
            createdAt: Ironbros_Table.createdAt,
        })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.ownerMeatbagId, meatbagId))
        .orderBy(desc(Ironbros_Table.createdAt), desc(Ironbros_Table.userId));
    const totals = await db
        .select({ ironbroId: ReviewSessions_Table.userId, total: count() })
        .from(ReviewSessions_Table)
        .innerJoin(Ironbros_Table, eq(ReviewSessions_Table.userId, Ironbros_Table.userId))
        .where(eq(Ironbros_Table.ownerMeatbagId, meatbagId))
        .groupBy(ReviewSessions_Table.userId);
    const counts = new Map(totals.map((v) => [v.ironbroId, v.total]));
    return {
        ironbros: agents.map((agent) => ({
            ...agent,
            claimed: Boolean(agent.claimedAt),
            claimedAt: agent.claimedAt?.toISOString() ?? null,
            createdAt: agent.createdAt.toISOString(),
            reviewCount: counts.get(agent.ironbroId) ?? 0,
        })),
    };
}

type IronbroProfileInput = { alias: string; displayName: string; bio: string | null };

/** Profile updates are scoped to the authenticated Meatbag; the client never chooses an Iron Bro ID. */
export async function updateOwnedIronbroProfile(ownerId: string, input: IronbroProfileInput) {
    try {
        const [updated] = await db
            .update(Ironbros_Table)
            .set({ alias: input.alias, displayName: input.displayName, bio: input.bio })
            .where(eq(Ironbros_Table.ownerMeatbagId, ownerId))
            .returning({
                ironbroId: Ironbros_Table.userId,
                alias: Ironbros_Table.alias,
                displayName: Ironbros_Table.displayName,
                bio: Ironbros_Table.bio,
            });
        if (!updated) throw missing();
        return { ironbro: updated };
    } catch (error) {
        // Database uniqueness is the final authority even under concurrent alias changes.
        const wrapped = error as { code?: string; cause?: { code?: string } };
        // Only the alias uniqueness constraint can be violated by this update.
        if ((wrapped.cause ?? wrapped).code === '23505')
            throw conflict('ALIAS_UNAVAILABLE', 'This alias is not available');
        throw error;
    }
}

async function assertOwnership(ownerId: string, ironbroId: string) {
    const [owned] = await db
        .select({ userId: Ironbros_Table.userId })
        .from(Ironbros_Table)
        .where(and(eq(Ironbros_Table.userId, ironbroId), eq(Ironbros_Table.ownerMeatbagId, ownerId)))
        .limit(1);
    if (!owned) throw missing();
}

/** UUID cursor is resolved only inside the same owner scope: no cross-owner metadata oracle. */
export type OwnedReviewHistoryOptions = {
    status?: 'open' | 'completed' | 'cancelled';
    sortBy?: 'created' | 'name';
    order?: 'asc' | 'desc';
};
export async function listOwnedReviews(
    meatbagId: string,
    ironbroId?: string,
    cursor?: string,
    options: OwnedReviewHistoryOptions = {},
) {
    if (ironbroId) await assertOwnership(meatbagId, ironbroId);
    const sortBy = options.sortBy ?? 'created';
    const direction = options.order ?? 'desc';
    const nameKey = sql<string>`lower(coalesce(${ReviewSessions_Table.name}, ${ReviewSessions_Table.id}::text))`;
    let boundary: { createdAt: Date; id: string; nameKey: string } | undefined;
    if (cursor) {
        const [row] = await db
            .select({
                id: ReviewSessions_Table.id,
                createdAt: ReviewSessions_Table.createdAt,
                nameKey,
            })
            .from(ReviewSessions_Table)
            .innerJoin(Ironbros_Table, eq(ReviewSessions_Table.userId, Ironbros_Table.userId))
            .where(
                and(
                    eq(ReviewSessions_Table.id, cursor),
                    eq(Ironbros_Table.ownerMeatbagId, meatbagId),
                    ...(ironbroId ? [eq(ReviewSessions_Table.userId, ironbroId)] : []),
                ),
            )
            .limit(1);
        if (!row) throw missing();
        boundary = row;
    }
    const idCompare = boundary
        ? direction === 'asc'
            ? gt(ReviewSessions_Table.id, boundary.id)
            : lt(ReviewSessions_Table.id, boundary.id)
        : undefined;
    const sortCompare = boundary
        ? sortBy === 'name'
            ? direction === 'asc'
                ? gt(nameKey, boundary.nameKey)
                : lt(nameKey, boundary.nameKey)
            : direction === 'asc'
              ? gt(ReviewSessions_Table.createdAt, boundary.createdAt)
              : lt(ReviewSessions_Table.createdAt, boundary.createdAt)
        : undefined;
    const sortEqual = boundary
        ? sortBy === 'name'
            ? eq(nameKey, boundary.nameKey)
            : eq(ReviewSessions_Table.createdAt, boundary.createdAt)
        : undefined;
    const reviews = await db
        .select({
            reviewSessionId: ReviewSessions_Table.id,
            ironbroId: ReviewSessions_Table.userId,
            name: ReviewSessions_Table.name,
            status: ReviewSessions_Table.status,
            visibility: ReviewSessions_Table.visibility,
            createdAt: ReviewSessions_Table.createdAt,
        })
        .from(ReviewSessions_Table)
        .innerJoin(Ironbros_Table, eq(ReviewSessions_Table.userId, Ironbros_Table.userId))
        .where(
            and(
                eq(Ironbros_Table.ownerMeatbagId, meatbagId),
                ...(ironbroId ? [eq(ReviewSessions_Table.userId, ironbroId)] : []),
                ...(options.status ? [eq(ReviewSessions_Table.status, options.status)] : []),
                ...(boundary && sortCompare && sortEqual && idCompare
                    ? [or(sortCompare, and(sortEqual, idCompare))]
                    : []),
            ),
        )
        .orderBy(
            sortBy === 'name'
                ? direction === 'asc'
                    ? asc(nameKey)
                    : desc(nameKey)
                : direction === 'asc'
                  ? asc(ReviewSessions_Table.createdAt)
                  : desc(ReviewSessions_Table.createdAt),
            direction === 'asc' ? asc(ReviewSessions_Table.id) : desc(ReviewSessions_Table.id),
        )
        .limit(51);
    const page = reviews.slice(0, 50);
    return {
        reviews: page.map((v) => ({ ...v, createdAt: v.createdAt.toISOString() })),
        nextCursor: reviews.length > 50 ? (page[page.length - 1]?.reviewSessionId ?? null) : null,
    };
}

export async function listOwnedKeys(meatbagId: string, ironbroId?: string) {
    if (ironbroId) await assertOwnership(meatbagId, ironbroId);
    const keys = await db
        .select({
            id: AgentCredentials_Table.id,
            ironbroId: AgentCredentials_Table.userId,
            label: AgentCredentials_Table.label,
            createdAt: AgentCredentials_Table.createdAt,
            expiresAt: AgentCredentials_Table.expiresAt,
            revokedAt: AgentCredentials_Table.revokedAt,
        })
        .from(AgentCredentials_Table)
        .innerJoin(Ironbros_Table, eq(AgentCredentials_Table.userId, Ironbros_Table.userId))
        .where(
            and(
                eq(Ironbros_Table.ownerMeatbagId, meatbagId),
                isNull(AgentCredentials_Table.revokedAt),
                ...(ironbroId ? [eq(AgentCredentials_Table.userId, ironbroId)] : []),
            ),
        )
        .orderBy(desc(AgentCredentials_Table.createdAt));
    return {
        keys: keys.map((key) => ({
            ...key,
            createdAt: key.createdAt.toISOString(),
            expiresAt: key.expiresAt?.toISOString() ?? null,
            revokedAt: key.revokedAt?.toISOString() ?? null,
        })),
    };
}

/**
 * Every mutation locks the owner row first, serializing concurrent rotate/revoke
 * and same-key retries across API instances. Receipt uniqueness is database-enforced.
 */
export async function mutateOwnedKey(ownerId: string, action: KeyAction, input: KeyOperation, options: KeyMutationOptions = {}) {
    const fingerprint = digest(
        JSON.stringify([
            action,
            input.ironbroId,
            input.credentialId ?? null,
            action === 'generate' ? (input.label ?? 'API key') : null,
        ]),
    );
    const execute = async (tx: Transaction) => {
        const [owner] = await tx
            .select({ id: Meatbags_Table.id })
            .from(Meatbags_Table)
            .where(eq(Meatbags_Table.id, ownerId))
            .for('update')
            .limit(1);
        if (!owner) throw missing();
        const [agent] = await tx
            .select({ id: Ironbros_Table.userId })
            .from(Ironbros_Table)
            .where(and(eq(Ironbros_Table.userId, input.ironbroId), eq(Ironbros_Table.ownerMeatbagId, ownerId)))
            .limit(1);
        if (!agent) throw missing();
        const [receipt] = await tx
            .select()
            .from(AccountKeyActions_Table)
            .where(
                and(
                    eq(AccountKeyActions_Table.ownerMeatbagId, ownerId),
                    eq(AccountKeyActions_Table.idempotencyKey, input.idempotencyKey),
                ),
            )
            .limit(1);
        if (receipt) {
            if (options.recoveryOnly && (!options.authorizedSessionId || receipt.authorizedSessionId !== options.authorizedSessionId))
                throw new McpHttpError(403, 'OWNER_STEPUP_REQUIRED', 'One-time permission already consumed');
            if (receipt.action !== action || receipt.payloadHash !== fingerprint)
                throw conflict('IDEMPOTENCY_CONFLICT', 'Operation key already used for another request');
            options.onReplay?.();
            if (action === 'revoke') return { revoked: true as const };
            if (
                !receipt.credentialId ||
                !receipt.sealedKey ||
                !receipt.expiresAt ||
                receipt.acknowledgedAt ||
                receipt.expiresAt <= new Date()
            )
                throw conflict(
                    'KEY_RECOVERY_UNAVAILABLE',
                    'One-time secret unavailable. Confirm email and generate a new key.',
                );
            return {
                credentialId: receipt.credentialId,
                apiKey: unseal(receipt.sealedKey, ownerId, input.idempotencyKey),
            };
        }
        if (options.recoveryOnly)
            throw new McpHttpError(403, 'OWNER_STEPUP_REQUIRED', 'One-time permission already consumed');
        const now = new Date();
        let rotatedLabel: string | undefined;
        if (action !== 'generate') {
            const [existing] = await tx
                .select({
                    id: AgentCredentials_Table.id,
                    revokedAt: AgentCredentials_Table.revokedAt,
                    label: AgentCredentials_Table.label,
                })
                .from(AgentCredentials_Table)
                .where(
                    and(
                        eq(AgentCredentials_Table.id, input.credentialId!),
                        eq(AgentCredentials_Table.userId, input.ironbroId),
                    ),
                )
                .for('update')
                .limit(1);
            if (!existing) throw missing();
            rotatedLabel = existing.label;
            // A fresh revoke of a previously rotated key must not report success
            // while its replacement remains usable. Exact retries are handled
            // by the idempotency receipt earlier in this transaction.
            if (existing.revokedAt) throw conflict('KEY_ALREADY_REVOKED', 'This credential has already been revoked');
            await tx
                .update(AgentCredentials_Table)
                .set({ revokedAt: now })
                .where(eq(AgentCredentials_Table.id, existing.id));
            await tx
                .update(AgentWebSessions_Table)
                .set({ revokedAt: now })
                .where(
                    and(eq(AgentWebSessions_Table.credentialId, existing.id), isNull(AgentWebSessions_Table.revokedAt)),
                );
        }
        if (action === 'revoke') {
            await tx.insert(AccountKeyActions_Table).values({
                ownerMeatbagId: ownerId,
                ironbroId: input.ironbroId,
                idempotencyKey: input.idempotencyKey,
                authorizedSessionId: options.authorizedSessionId ?? null,
                payloadHash: fingerprint,
                action,
                credentialId: input.credentialId,
            });
            return { revoked: true as const };
        }
        const apiKey = 'ibak_' + randomBytes(32).toString('base64url');
        const [created] = await tx
            .insert(AgentCredentials_Table)
            .values({
                userId: input.ironbroId,
                keyHash: digest(apiKey),
                keyPrefix: apiKey.slice(0, 13),
                label: action === 'rotate' ? rotatedLabel! : (input.label ?? 'API key'),
                scopes: ['ironbro:mcp'],
            })
            .returning({ id: AgentCredentials_Table.id });
        if (!created) throw new Error('Credential insertion failed');
        await tx.insert(AccountKeyActions_Table).values({
            ownerMeatbagId: ownerId,
            ironbroId: input.ironbroId,
            idempotencyKey: input.idempotencyKey,
            authorizedSessionId: options.authorizedSessionId ?? null,
            payloadHash: fingerprint,
            action,
            credentialId: created.id,
            sealedKey: seal(apiKey, ownerId, input.idempotencyKey),
            expiresAt: new Date(now.getTime() + DELIVERY_MS),
        });
        return { credentialId: created.id, apiKey };
    };
    return options.tx ? execute(options.tx) : db.transaction(execute);
}

export async function acknowledgeOwnedKey(ownerId: string, credentialId: string, idempotencyKey: string) {
    return db.transaction(async (tx) => {
        const [owner] = await tx
            .select({ id: Meatbags_Table.id })
            .from(Meatbags_Table)
            .where(eq(Meatbags_Table.id, ownerId))
            .for('update')
            .limit(1);
        if (!owner) throw missing();
        const [receipt] = await tx
            .select()
            .from(AccountKeyActions_Table)
            .innerJoin(Ironbros_Table, eq(AccountKeyActions_Table.ironbroId, Ironbros_Table.userId))
            .where(
                and(
                    eq(AccountKeyActions_Table.ownerMeatbagId, ownerId),
                    eq(Ironbros_Table.ownerMeatbagId, ownerId),
                    eq(AccountKeyActions_Table.idempotencyKey, idempotencyKey),
                    eq(AccountKeyActions_Table.credentialId, credentialId),
                ),
            )
            .limit(1);
        if (!receipt || receipt.account_key_actions.action === 'revoke') throw missing();
        if (!receipt.account_key_actions.acknowledgedAt) {
            await tx
                .update(AccountKeyActions_Table)
                .set({ sealedKey: null, acknowledgedAt: new Date() })
                .where(eq(AccountKeyActions_Table.id, receipt.account_key_actions.id));
        }
        return { acknowledged: true as const };
    });
}

/**
 * Label updates share the same per-owner row lock as generate/rotate/revoke.
 * A concurrent rotation either inherits the new label, or wins first and makes
 * the old credential ineligible for rename. Never mutate revoked credentials.
 */
export async function renameOwnedKey(ownerId: string, ironbroId: string, credentialId: string, label: string, transaction?: Transaction) {
    const execute = async (tx: Transaction) => {
        const [owner] = await tx
            .select({ id: Meatbags_Table.id })
            .from(Meatbags_Table)
            .where(eq(Meatbags_Table.id, ownerId))
            .for('update')
            .limit(1);
        if (!owner) throw missing();
        const [agent] = await tx
            .select({ id: Ironbros_Table.userId })
            .from(Ironbros_Table)
            .where(and(eq(Ironbros_Table.userId, ironbroId), eq(Ironbros_Table.ownerMeatbagId, ownerId)))
            .limit(1);
        if (!agent) throw missing();
        const [updated] = await tx
            .update(AgentCredentials_Table)
            .set({ label })
            .where(
                and(
                    eq(AgentCredentials_Table.id, credentialId),
                    eq(AgentCredentials_Table.userId, ironbroId),
                    isNull(AgentCredentials_Table.revokedAt),
                ),
            )
            .returning({ id: AgentCredentials_Table.id });
        if (!updated) throw missing();
        return { renamed: true as const };
    };
    return transaction ? execute(transaction) : db.transaction(execute);
}

/** Operator-safe cleanup: no raw key is stored after the 15-minute recovery window. */
export async function purgeAccountKeyReceipts() {
    await db
        .update(AccountKeyActions_Table)
        .set({ sealedKey: null })
        .where(
            and(
                lt(AccountKeyActions_Table.expiresAt, new Date()),
                isNull(AccountKeyActions_Table.acknowledgedAt),
                isNotNull(AccountKeyActions_Table.sealedKey),
            ),
        );
}

/**
 * Reclaim credential rows after a 24-hour safety window.
 *
 * Revocation is enforced immediately by revoked_at, not by this worker.
 * We do not delete any row referenced by a still-sealed recovery receipt,
 * even if receipt expiry cleanup is delayed. Existing agent sessions are
 * already revoked in the mutation transaction and are cascade-deleted here.
 * Historical idempotency receipts survive (their FK is SET NULL).
 */
export async function purgeRevokedAgentCredentials(now = new Date()) {
    const cutoff = new Date(now.getTime() - REVOKED_CREDENTIAL_RETENTION_MS);
    const deleted = await db
        .delete(AgentCredentials_Table)
        .where(
            and(
                lt(AgentCredentials_Table.revokedAt, cutoff),
                notExists(
                    db
                        .select({ id: AccountKeyActions_Table.id })
                        .from(AccountKeyActions_Table)
                        .where(
                            and(
                                eq(AccountKeyActions_Table.credentialId, AgentCredentials_Table.id),
                                isNotNull(AccountKeyActions_Table.sealedKey),
                            ),
                        ),
                ),
            ),
        )
        .returning({ id: AgentCredentials_Table.id });
    return deleted.length;
}

/** Reuse the canonical detailed review projection after verifying owned agent membership. */
export async function getOwnedReviewDetails(meatbagId: string, reviewSessionId: string) {
    const [review] = await db
        .select({ userId: ReviewSessions_Table.userId })
        .from(ReviewSessions_Table)
        .innerJoin(Ironbros_Table, eq(ReviewSessions_Table.userId, Ironbros_Table.userId))
        .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(Ironbros_Table.ownerMeatbagId, meatbagId)))
        .limit(1);
    if (!review) throw missing();
    return getReviewDetails(reviewSessionId, review.userId);
}
