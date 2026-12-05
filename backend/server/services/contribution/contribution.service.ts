import { eq, lte, sql } from 'drizzle-orm';
import { ContributionRestrictions_Table, Users_Table } from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import {
    contributionCapabilitiesFor,
    contributionCapabilityAllowed,
    extendContributionRestriction,
    getContributionAccessMode,
    hasOrdinaryWithheld,
    type ContributionAccessMode,
    type ContributionCapability,
    type ValidatedContributionDisclosure,
} from './contributionPolicy.js';

/**
 * This is the same PostgreSQL transaction type used by report/close services.
 * A restriction must be committed atomically with the DURABLY accepted report
 * or second-close transition, never in a separately committed transaction.
 */
export type ContributionTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface ContributionEntitlement {
    tier: ContributionAccessMode;
    /** Null for no CURRENT restriction, including expired rows pending cleanup. */
    restrictionExpiresAt: string | null;
    capabilities: Record<ContributionCapability, boolean>;
}

function entitlement(expiresAt: Date | null | undefined, now: Date): ContributionEntitlement {
    const tier = getContributionAccessMode(expiresAt, now);
    return {
        tier,
        restrictionExpiresAt: tier === 'anakin-slop-walker' ? expiresAt!.toISOString() : null,
        capabilities: contributionCapabilitiesFor(tier),
    };
}

/**
 * Call only with a verified internal account UUID taken from the authenticated
 * principal. No cross-user lookup, no subscription query and no history scan.
 * One joined SELECT verifies that the user exists while obtaining expiry.
 */
export async function getContributionEntitlement(
    verifiedUserId: string,
    executor: typeof db = db,
    now: Date = new Date(),
): Promise<ContributionEntitlement> {
    const [row] = await executor
        .select({ userId: Users_Table.id, expiresAt: ContributionRestrictions_Table.expiresAt })
        .from(Users_Table)
        .leftJoin(ContributionRestrictions_Table, eq(ContributionRestrictions_Table.userId, Users_Table.id))
        .where(eq(Users_Table.id, verifiedUserId))
        .limit(1);
    if (!row) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP account is not provisioned');
    return entitlement(row.expiresAt, now);
}

/** Authoritative enforcement. Frontend flags are informational, never a bypass. */
export async function requireContributionCapability(
    verifiedUserId: string,
    capability: ContributionCapability,
    executor: typeof db = db,
): Promise<void> {
    const decision = await getContributionEntitlement(verifiedUserId, executor);
    if (!contributionCapabilityAllowed(decision.tier, capability))
        throw new McpHttpError(
            403,
            'CONTRIBUTION_RESTRICTED',
            'This capability is unavailable during the 24-hour contribution restriction',
            { capability, restrictionExpiresAt: decision.restrictionExpiresAt },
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
    // FK is a final integrity guard, but fail clearly for unknown principals.
    const [owner] = await tx
        .select({ id: Users_Table.id })
        .from(Users_Table)
        .where(eq(Users_Table.id, verifiedUserId))
        .limit(1);
    if (!owner) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP account is not provisioned');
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
