import { and, eq } from 'drizzle-orm';
import {
    ReporterProfiles_Table,
    ReviewChecks_Table,
    SignalDeliveries_Table,
    ReviewSessions_Table,
    Signals_Table,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { issueSecurityGrant } from './securityReportJwt.js';
import { hasPersonalIdentity, SECURITY_SIGNAL_CATEGORY } from './securityReportPolicy.js';

async function scopedSecurityChecks(executor: Parameters<Parameters<typeof db.transaction>[0]>[0], requestId: string) {
    return executor
        .select({
            signalId: ReviewChecks_Table.signalId,
            name: Signals_Table.name,
            summary: Signals_Table.summary,
        })
        .from(ReviewChecks_Table)
        .innerJoin(Signals_Table, eq(ReviewChecks_Table.signalId, Signals_Table.id))
        .where(
            and(
                eq(ReviewChecks_Table.signalDeliveryId, requestId),
                eq(ReviewChecks_Table.checkStatus, 'served'),
                eq(Signals_Table.category, SECURITY_SIGNAL_CATEGORY),
            ),
        );
}

export async function getEligibleSecurityGrantSignals(requestId: string, userId: string) {
    const [delivery] = await db
        .select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table)
        .innerJoin(ReviewSessions_Table, eq(SignalDeliveries_Table.reviewSessionId, ReviewSessions_Table.id))
        .where(and(eq(SignalDeliveries_Table.id, requestId), eq(ReviewSessions_Table.userId, userId)))
        .limit(1);
    if (!delivery) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
    const [profile] = await db
        .select({
            firstName: ReporterProfiles_Table.firstName,
            lastName: ReporterProfiles_Table.lastName,
            linkedinId: ReporterProfiles_Table.linkedinId,
        })
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    if (!hasPersonalIdentity(profile))
        throw new McpHttpError(409, 'PERSONAL_IDENTITY_REQUIRED', 'No personal identity is attached');
    const signals = await db.transaction(async (tx) => scopedSecurityChecks(tx, requestId));
    return { requestId, signals: signals.map(({ signalId, name, summary }) => ({ signalId, name, summary })) };
}

/**
 * Only the authenticated browser owner can issue a capability. Serialize
 * against report recording on the delivery row so scope cannot be minted for
 * checks that were concurrently reported. No token/payload is persisted.
 */
export async function createSecurityGrant(
    requestId: string,
    signalIds: string[],
    userId: string,
    verifiedIdentityVersion?: number,
) {
    return db.transaction(async (tx) => {
        const [locator] = await tx
            .select({ reviewSessionId: SignalDeliveries_Table.reviewSessionId })
            .from(SignalDeliveries_Table)
            .innerJoin(ReviewSessions_Table, eq(SignalDeliveries_Table.reviewSessionId, ReviewSessions_Table.id))
            .where(and(eq(SignalDeliveries_Table.id, requestId), eq(ReviewSessions_Table.userId, userId)))
            .limit(1);
        if (!locator) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
        // Consistent lock order with report: session before delivery.
        await tx
            .select({ id: ReviewSessions_Table.id })
            .from(ReviewSessions_Table)
            .where(and(eq(ReviewSessions_Table.id, locator.reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
            .for('update');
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
        const [profile] = await tx
            .select({
                firstName: ReporterProfiles_Table.firstName,
                lastName: ReporterProfiles_Table.lastName,
                linkedinId: ReporterProfiles_Table.linkedinId,
                updatedAt: ReporterProfiles_Table.updatedAt,
            })
            .from(ReporterProfiles_Table)
            .where(eq(ReporterProfiles_Table.userId, userId))
            .for('share')
            .limit(1);
        if (!hasPersonalIdentity(profile))
            throw new McpHttpError(409, 'PERSONAL_IDENTITY_REQUIRED', 'No personal identity is attached');
        if (verifiedIdentityVersion !== undefined && profile!.updatedAt.getTime() !== verifiedIdentityVersion)
            throw new McpHttpError(409, 'HUMAN_STEP_UP_REQUIRED', 'Identity changed since reauthentication');
        const available = await scopedSecurityChecks(tx, requestId);
        const allowed = new Set(available.map((check) => check.signalId));
        if (
            !signalIds.length ||
            new Set(signalIds).size !== signalIds.length ||
            signalIds.some((id) => !allowed.has(id))
        )
            throw new McpHttpError(
                409,
                'AUTHORIZATION_SCOPE_INVALID',
                'Only pending security checks may be authorized',
            );
        const grant = issueSecurityGrant({
            userId,
            requestId,
            signalIds,
            identityVersion: profile!.updatedAt.getTime(),
        });
        return { ...grant, requestId, signalIds };
    });
}
