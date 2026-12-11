import { and, eq } from 'drizzle-orm';
import { Ironbros_Table, IronbroSafeguardPolicies_Table } from '@iron-bro/db/restricted';
import { signalCategoryCodeValues, signalCategoryLabels } from '@iron-bro/db/safe';
import type {
    WebSafeguardPolicy_UpdateRequest,
    WebSafeguardPolicies_BatchUpdateRequest,
    WebSafeguardPolicies_Response,
} from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { defaultRequiresHumanApproval, effectiveRequiresHumanApproval } from './securityReportPolicy.js';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Same row lock is held by reporting, grant issuance and policy mutation.
 * This makes absent overrides safe from phantom/default-row races. Policy at
 * report enforcement time wins, including for checks issued earlier.
 */
export async function lockSafeguardPolicyOwner(
    tx: Transaction,
    userId: string,
    mode: 'share' | 'update',
    allowUnclaimed = false,
): Promise<string | null> {
    const [owner] = await tx
        .select({
            ownerMeatbagId: Ironbros_Table.ownerMeatbagId,
            claimedAt: Ironbros_Table.claimedAt,
        })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, userId))
        .for(mode)
        .limit(1);
    if (!owner?.ownerMeatbagId || !owner.claimedAt) {
        if (allowUnclaimed) return null;
        throw new McpHttpError(403, 'HUMAN_STEP_UP_UNAVAILABLE', 'This Iron Bro has no verified human owner');
    }
    return owner.ownerMeatbagId;
}

export async function readSafeguardOverrides(tx: Transaction, userId: string): Promise<Map<string, boolean>> {
    const rows = await tx
        .select({
            category: IronbroSafeguardPolicies_Table.category,
            requireHumanApproval: IronbroSafeguardPolicies_Table.requireHumanApproval,
        })
        .from(IronbroSafeguardPolicies_Table)
        .where(eq(IronbroSafeguardPolicies_Table.ironbroId, userId));
    return new Map(rows.map((row) => [row.category, row.requireHumanApproval]));
}

function describePolicies(userId: string, overrides: ReadonlyMap<string, boolean>): WebSafeguardPolicies_Response {
    return {
        ironbroId: userId,
        policies: signalCategoryCodeValues.map((category) => ({
            category,
            label: signalCategoryLabels[category],
            defaultRequireHumanApproval: defaultRequiresHumanApproval(category),
            requireHumanApproval: effectiveRequiresHumanApproval(category, overrides),
            override: overrides.get(category) ?? null,
        })),
    };
}

export async function listSafeguardPolicies(userId: string): Promise<WebSafeguardPolicies_Response> {
    return db.transaction(async (tx) => {
        await lockSafeguardPolicyOwner(tx, userId, 'share');
        return describePolicies(userId, await readSafeguardOverrides(tx, userId));
    });
}

/** Check every expected value under the same owner lock, then commit all writes atomically. */
export async function updateSafeguardPolicies(
    userId: string,
    input: WebSafeguardPolicies_BatchUpdateRequest,
    expectedHumanOwnerId: string,
    transaction?: Transaction,
): Promise<WebSafeguardPolicies_Response> {
    const execute = async (tx: Transaction) => {
        const ownerId = await lockSafeguardPolicyOwner(tx, userId, 'update');
        if (ownerId !== expectedHumanOwnerId)
            throw new McpHttpError(403, 'HUMAN_OWNER_CHANGED', 'Human owner changed; reauthenticate before retrying');
        const overrides = await readSafeguardOverrides(tx, userId);
        // No writes before all CAS checks: an outdated category cannot partially apply a batch.
        for (const update of input.updates) {
            if (effectiveRequiresHumanApproval(update.category, overrides) !== update.expectedRequireHumanApproval)
                throw new McpHttpError(
                    409,
                    'POLICY_CONFLICT',
                    'Safeguard settings changed; refresh them and reconfirm',
                );
        }
        for (const update of input.updates) {
            if (update.requireHumanApproval === defaultRequiresHumanApproval(update.category)) {
                await tx
                    .delete(IronbroSafeguardPolicies_Table)
                    .where(
                        and(
                            eq(IronbroSafeguardPolicies_Table.ironbroId, userId),
                            eq(IronbroSafeguardPolicies_Table.category, update.category),
                        ),
                    );
                overrides.delete(update.category);
            } else {
                await tx
                    .insert(IronbroSafeguardPolicies_Table)
                    .values({
                        ironbroId: userId,
                        category: update.category,
                        requireHumanApproval: update.requireHumanApproval,
                    })
                    .onConflictDoUpdate({
                        target: [IronbroSafeguardPolicies_Table.ironbroId, IronbroSafeguardPolicies_Table.category],
                        set: { requireHumanApproval: update.requireHumanApproval, updatedAt: new Date() },
                    });
                overrides.set(update.category, update.requireHumanApproval);
            }
        }
        return describePolicies(userId, overrides);
    };
    return transaction ? execute(transaction) : db.transaction(execute);
}

/** Retain the existing single-category endpoint for backwards compatibility. */
export async function updateSafeguardPolicy(
    userId: string,
    input: WebSafeguardPolicy_UpdateRequest,
    expectedHumanOwnerId: string,
    transaction?: Transaction,
): Promise<WebSafeguardPolicies_Response> {
    return updateSafeguardPolicies(userId, { updates: [input] }, expectedHumanOwnerId, transaction);
}
