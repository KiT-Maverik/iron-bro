import { and, eq } from 'drizzle-orm';
import {
    ReviewChecks_Table,
    SignalDeliveries_Table,
    ReviewSessions_Table,
    Signals_Table,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { issueSecurityGrant, securityOwnerBinding } from './securityReportJwt.js';
import { effectiveRequiresHumanApproval } from './securityReportPolicy.js';
import { lockSafeguardPolicyOwner, readSafeguardOverrides } from './safeguardPolicy.service.js';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function scopedSecurityChecks(tx: Transaction, requestId: string, overrides: ReadonlyMap<string, boolean>) {
    const pending = await tx
        .select({
            signalId: ReviewChecks_Table.signalId,
            category: Signals_Table.category,
            name: Signals_Table.name,
            summary: Signals_Table.summary,
        })
        .from(ReviewChecks_Table)
        .innerJoin(Signals_Table, eq(ReviewChecks_Table.signalId, Signals_Table.id))
        .where(and(eq(ReviewChecks_Table.signalDeliveryId, requestId), eq(ReviewChecks_Table.checkStatus, 'served')));
    return pending
        .filter((item) => effectiveRequiresHumanApproval(item.category, overrides))
        .map(({ signalId, category, name, summary }) => ({ signalId, category, name, summary }));
}

/** Public signal descriptions only; no protected findings or authorization secrets. */
export async function getEligibleSecurityGrantSignals(requestId: string, userId: string) {
    return db.transaction(async (tx) => {
        const [delivery] = await tx
            .select({ id: SignalDeliveries_Table.id })
            .from(SignalDeliveries_Table)
            .innerJoin(ReviewSessions_Table, eq(SignalDeliveries_Table.reviewSessionId, ReviewSessions_Table.id))
            .where(and(eq(SignalDeliveries_Table.id, requestId), eq(ReviewSessions_Table.userId, userId)))
            .limit(1);
        if (!delivery) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
        await lockSafeguardPolicyOwner(tx, userId, 'share');
        const overrides = await readSafeguardOverrides(tx, userId);
        return { requestId, signals: await scopedSecurityChecks(tx, requestId, overrides) };
    });
}

/**
 * Exact-subset capability is minted only AFTER the independent, one-use human
 * step-up is consumed by the web route. Delivery -> owner locks match report.
 */
export async function createSecurityGrant(
    requestId: string,
    signalIds: string[],
    userId: string,
    expectedHumanOwnerId: string,
) {
    return db.transaction(async (tx) => {
        // Use the canonical session-owned locator before acquiring locks.
        // Reports and grants both lock review session -> delivery -> owner;
        // unauthenticated or foreign delivery UUIDs are indistinguishable.
        const [locator] = await tx
            .select({ reviewSessionId: SignalDeliveries_Table.reviewSessionId })
            .from(SignalDeliveries_Table)
            .innerJoin(ReviewSessions_Table, eq(SignalDeliveries_Table.reviewSessionId, ReviewSessions_Table.id))
            .where(and(eq(SignalDeliveries_Table.id, requestId), eq(ReviewSessions_Table.userId, userId)))
            .limit(1);
        if (!locator) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
        const [review] = await tx
            .select({ status: ReviewSessions_Table.status })
            .from(ReviewSessions_Table)
            .where(and(eq(ReviewSessions_Table.id, locator.reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
            .for('update')
            .limit(1);
        if (review?.status !== 'open')
            throw new McpHttpError(409, 'REVIEW_CLOSED', 'Finalized reviews cannot be authorized');
        const [delivery] = await tx
            .select({ id: SignalDeliveries_Table.id })
            .from(SignalDeliveries_Table)
            .where(
                and(
                    eq(SignalDeliveries_Table.id, requestId),
                    eq(SignalDeliveries_Table.reviewSessionId, locator.reviewSessionId),
                ),
            )
            .for('update')
            .limit(1);
        if (!delivery) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
        const humanOwnerId = await lockSafeguardPolicyOwner(tx, userId, 'share');
        if (humanOwnerId !== expectedHumanOwnerId)
            throw new McpHttpError(403, 'HUMAN_OWNER_CHANGED', 'Human owner changed; reauthenticate before retrying');
        const overrides = await readSafeguardOverrides(tx, userId);
        const available = await scopedSecurityChecks(tx, requestId, overrides);
        const allowed = new Set(available.map((check) => check.signalId));
        if (
            !signalIds.length ||
            new Set(signalIds).size !== signalIds.length ||
            signalIds.some((id) => !allowed.has(id))
        )
            throw new McpHttpError(
                409,
                'AUTHORIZATION_SCOPE_INVALID',
                'Only pending safeguarded checks may be authorized',
            );
        const grant = issueSecurityGrant({
            userId,
            requestId,
            signalIds,
            ownerBinding: securityOwnerBinding(userId, humanOwnerId),
        });
        return { ...grant, requestId, signalIds };
    });
}
