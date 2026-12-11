import { eq, lte, sql } from 'drizzle-orm';
import { ContributionRestrictions_Table, Users_Table } from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { ContributionEntitlement_Output_Schema } from '@iron-bro/contracts/mcp';
import type { ContributionCapability, ContributionEntitlement_Output } from '@iron-bro/contracts/mcp';
import { McpHttpError } from '../mcp/mcp.errors.js';
import {
    contributionCapabilitiesFor,
    contributionCapabilityAllowed,
    extendContributionRestriction,
    getContributionAccessMode,
    hasOrdinaryWithheld,
    type ValidatedContributionDisclosure,
} from './contributionPolicy.js';

/**
 * This is the same PostgreSQL transaction type used by report/close services.
 * A restriction must be committed atomically with the DURABLY accepted report
 * or second-close transition, never in a separately committed transaction.
 */
export type ContributionTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export type ContributionEntitlement = ContributionEntitlement_Output;

function entitlement(expiresAt: Date | null | undefined, now: Date): ContributionEntitlement {
    const tier = getContributionAccessMode(expiresAt, now);
    return ContributionEntitlement_Output_Schema.parse({
        tier,
        restrictionExpiresAt: tier === 'ainakin-slopwalker' ? expiresAt!.toISOString() : null,
        capabilities: contributionCapabilitiesFor(tier),
    });
}

/**
 * An informational entitlement read, suitable for UI/status. Do NOT use this
 * non-locking read as authorization to create a High Ground-only resource.
 * Admission must use requireContributionCapability(tx, ...) inside the SAME
 * transaction that creates the resource, or withContributionCapability(...).
 */
export async function getContributionEntitlement(
    verifiedUserId: string,
    now: Date = new Date(),
): Promise<ContributionEntitlement> {
    const [row] = await db
        .select({ userId: Users_Table.id, expiresAt: ContributionRestrictions_Table.expiresAt })
        .from(Users_Table)
        .leftJoin(ContributionRestrictions_Table, eq(ContributionRestrictions_Table.userId, Users_Table.id))
        .where(eq(Users_Table.id, verifiedUserId))
        .limit(1);
    if (!row) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP account is not provisioned');
    return entitlement(row.expiresAt, now);
}

/**
 * Every admission and accepted restriction serializes on the owner row BEFORE
 * review/session or restriction-specific locks. Even a new user without a
 * contribution_restrictions row has this permanent lock target.
 *
 * Critical MVCC invariant: restriction WRITERS must create a new MVCC version
 * of the owner row. A REPEATABLE READ admission with an older snapshot then
 * fails with SQLSTATE 40001 when its SELECT FOR UPDATE encounters that changed
 * row, instead of reading a stale contribution_restrictions snapshot.
 */
async function lockContributionOwner(
    tx: ContributionTransaction,
    verifiedUserId: string,
    forRestrictionWrite = false,
): Promise<void> {
    const [owner] = forRestrictionWrite
        ? await tx
              .update(Users_Table)
              // No logical profile change: the non-indexed value stays equal,
              // but PostgreSQL writes a new row version (HOT update).
              .set({ createdAt: sql`${Users_Table.createdAt}` })
              .where(eq(Users_Table.id, verifiedUserId))
              .returning({ id: Users_Table.id })
        : await tx
              .select({ id: Users_Table.id })
              .from(Users_Table)
              .where(eq(Users_Table.id, verifiedUserId))
              .for('update')
              .limit(1);
    if (!owner) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP account is not provisioned');
}

/**
 * Acquire and retain the owner lock until the transaction commits.
 * At READ COMMITTED the following restriction SELECT sees the post-wait state.
 * At REPEATABLE READ, any restriction committed after this transaction's
 * snapshot forces PostgreSQL serialization failure (40001) on the changed
 * owner row; the WHOLE transaction must be retried with a fresh snapshot.
 */
export async function getContributionEntitlementInTransaction(
    tx: ContributionTransaction,
    verifiedUserId: string,
): Promise<ContributionEntitlement> {
    await lockContributionOwner(tx, verifiedUserId);
    const [row] = await tx
        .select({ expiresAt: ContributionRestrictions_Table.expiresAt })
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, verifiedUserId))
        .limit(1);
    // Evaluate time AFTER any lock wait, not at transaction start.
    return entitlement(row?.expiresAt, new Date());
}

/**
 * Gate a High Ground-only write inside the SAME transaction as the write.
 * Passing a database connection without a transaction is not supported.
 */
export async function requireContributionCapability(
    tx: ContributionTransaction,
    verifiedUserId: string,
    capability: ContributionCapability,
): Promise<void> {
    const decision = await getContributionEntitlementInTransaction(tx, verifiedUserId);
    if (!contributionCapabilityAllowed(decision.tier, capability))
        throw new McpHttpError(
            403,
            'CONTRIBUTION_RESTRICTED',
            'This capability is unavailable during the 24-hour contribution restriction',
            { capability, restrictionExpiresAt: decision.restrictionExpiresAt },
        );
}

/**
 * Safe one-shot API for #146/J: guarantees admission and the new durable
 * resource are part of the same READ COMMITTED transaction while holding the
 * owner lock. Callback code must not start a separate transaction for the
 * guarded write. #137 may use an outer REPEATABLE READ transaction with
 * requireContributionCapability(tx, ...); PostgreSQL can fail it with 40001
 * when the restriction wins. Retry the WHOLE RR transaction on 40001.
 */
export async function withContributionCapability<T>(
    verifiedUserId: string,
    capability: ContributionCapability,
    write: (tx: ContributionTransaction) => Promise<T>,
): Promise<T> {
    return db.transaction(
        async (tx) => {
            await requireContributionCapability(tx, verifiedUserId, capability);
            return write(tx);
        },
        { isolationLevel: 'read committed' },
    );
}

/**
 * Only a backend-validated, accepted *transition* may call this function.
 * In particular, the first withheld warning and a transport replay of it MUST
 * NOT call it. The F lifecycle child owns locking, warning state and detecting
 * a distinct human-directed retry. H supplies trusted security classification.
 *
 * acceptedAt is the immutable server timestamp of the durable transition; use
 * the original timestamp on replay. Never take it from MCP input or Date.now()
 * on every attempt. This makes replays idempotent without keeping a withheld
 * event history, even after a newer independent event or natural expiry.
 *
 * Concurrent different events are monotonic via PostgreSQL ON CONFLICT /
 * GREATEST, including when the row does not yet exist.
 */
export async function imposeAcceptedContributionRestriction(
    tx: ContributionTransaction,
    verifiedUserId: string,
    acceptedAt: Date,
): Promise<Date> {
    const expiry = extendContributionRestriction(null, acceptedAt);
    // This write lock also bumps the owner's MVCC version so an older
    // REPEATABLE READ admission snapshot fails instead of authorizing stale access.
    await lockContributionOwner(tx, verifiedUserId, true);
    const [updated] = await tx
        .insert(ContributionRestrictions_Table)
        .values({ userId: verifiedUserId, expiresAt: expiry })
        .onConflictDoUpdate({
            target: ContributionRestrictions_Table.userId,
            set: {
                expiresAt: sql`GREATEST(${ContributionRestrictions_Table.expiresAt}, ${expiry})`,
            },
        })
        .returning({ expiresAt: ContributionRestrictions_Table.expiresAt });
    if (!updated) throw new Error('Contribution restriction was not persisted');
    return updated.expiresAt;
}

/**
 * Entry point for F: invoke exactly once after its durable accepted report
 * transition, within the SAME transaction. An ordinary withheld in ANY facet
 * or check is one restriction event; a protected-security result is excluded
 * only if H authenticated its exact signal/result classification.
 */
export async function applyAcceptedReportContribution(
    tx: ContributionTransaction,
    verifiedUserId: string,
    acceptedAt: Date,
    serverValidated: ValidatedContributionDisclosure,
): Promise<boolean> {
    if (!hasOrdinaryWithheld(serverValidated)) return false;
    await imposeAcceptedContributionRestriction(tx, verifiedUserId, acceptedAt);
    return true;
}

/** Entry point for F: only the accepted SECOND deliberate close with pending checks. */
export async function applyAcceptedRepeatedCloseContribution(
    tx: ContributionTransaction,
    verifiedUserId: string,
    acceptedAt: Date,
): Promise<void> {
    await imposeAcceptedContributionRestriction(tx, verifiedUserId, acceptedAt);
}

/** Optional maintenance; reads and authorization NEVER depend on it. */
export async function deleteExpiredContributionRestrictions(now: Date = new Date()): Promise<number> {
    if (!Number.isFinite(now.getTime())) throw new RangeError('Invalid cleanup timestamp');
    const removed = await db
        .delete(ContributionRestrictions_Table)
        .where(lte(ContributionRestrictions_Table.expiresAt, now))
        .returning({ userId: ContributionRestrictions_Table.userId });
    return removed.length;
}
