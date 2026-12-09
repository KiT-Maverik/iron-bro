import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import {
    ReviewAgentAssignments_Table,
    ReviewChecks_Table,
    ReviewLifecycleIntents_Table,
    ReviewSessions_Table,
    SignalDeliveries_Table,
    SignalDeliveryOwnerKeys_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { saveReport } from './mcp.service.js';
import { getReviewSession } from './reviewSession.service.js';
import { recordReviewIssuance } from './reviewSessionStatistics.service.js';
import { createSecurityGrant, getEligibleSecurityGrantSignals } from '../security/securityGrant.service.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Postgres integration requires DATABASE_URL');
after(closeDatabaseConnection);

test('delivery owner ledger enforces cross-review key uniqueness and session ownership, and session deletion cascades assigned and unassigned checks', async () => {
    const users = await db
        .insert(Users_Table)
        .values([0, 1].map(() => ({ authIssuer: 'delivery-ownership-integration', authSubject: randomUUID() })))
        .returning({ id: Users_Table.id });
    const [owner, outsider] = users;
    assert.ok(owner && outsider);
    const [signal] = await db
        .insert(Signals_Table)
        .values({
            slug: 'delivery-owner-test-' + randomUUID(),
            name: 'Delivery ownership regression signal',
            summary: 'Verify canonical session ownership and cascading deletion',
            source: 'human',
            category: 'CDQ',
            areas: ['backend'],
            problem: 'Direct delivery ownership can be misattributed',
            consequences: 'Wrong-account access or an orphaned report',
            detection: 'Compare session and derived owner-key records',
            recommendations: 'Use session-scoped authorization with relational integrity',
            exceptions: 'None for production deliveries',
        })
        .returning({ id: Signals_Table.id });
    assert.ok(signal);

    const [first, second] = await db
        .insert(ReviewSessions_Table)
        .values(
            [0, 1].map(() => ({
                userId: owner.id,
                createdTier: 'premium' as const,
                visibility: 'private' as const,
                status: 'cancelled' as const,
                selectionSnapshot: {},
            })),
        )
        .returning({ id: ReviewSessions_Table.id });
    assert.ok(first && second);

    const createDelivery = async (
        reviewSessionId: string,
        key: string,
        ledgerUserId = owner.id,
        agentAssignmentId?: string,
    ) =>
        db.transaction(async (tx) => {
            const [delivery] = await tx
                .insert(SignalDeliveries_Table)
                .values({
                    reviewSessionId,
                    agentAssignmentId: agentAssignmentId ?? null,
                    idempotencyKey: key,
                    issuanceFingerprint: 'a'.repeat(64),
                    isPremium: true,
                })
                .returning({ id: SignalDeliveries_Table.id });
            assert.ok(delivery);
            await tx.insert(SignalDeliveryOwnerKeys_Table).values({
                userId: ledgerUserId,
                idempotencyKey: key,
                signalDeliveryId: delivery.id,
            });
            const [published] = await tx
                .select({ revisionId: Signals_Table.publishedRevisionId })
                .from(Signals_Table)
                .where(eq(Signals_Table.id, signal.id))
                .for('share');
            assert.ok(published?.revisionId, 'new delivery must capture its published revision');
            await tx.insert(ReviewChecks_Table).values({
                signalDeliveryId: delivery.id,
                signalId: signal.id,
                signalRevisionId: published.revisionId,
            });
            await recordReviewIssuance(tx, reviewSessionId, [signal.id]);
            return delivery.id;
        });

    // Drizzle wraps SQLSTATE inside cause; test the actual database error code.
    const sqlState = (error: unknown): string | undefined => {
        const current = error as { code?: string; cause?: { code?: string } };
        return current.cause?.code ?? current.code;
    };
    try {
        const sharedKey = randomUUID();
        const firstDelivery = await createDelivery(first.id, sharedKey);
        await db.update(ReviewSessions_Table).set({ status: 'open' }).where(eq(ReviewSessions_Table.id, first.id));
        const report = {
            requestId: firstDelivery,
            checks: [
                {
                    signalId: signal.id,
                    checkStatus: 'skipped' as const,
                    finding: 'skipped' as const,
                    userVerdict: 'skipped' as const,
                    fixStatus: 'skipped' as const,
                    signalFeedback: 'not-evaluated' as const,
                },
            ],
            projectContext: {
                languages: [],
                frameworks: [],
                runtimes: [],
                ecosystems: [],
                tools: [],
                agentEnvironments: [],
            },
        };
        const notFound = (error: unknown) =>
            error instanceof McpHttpError && error.code === 'REVIEW_NOT_FOUND' && error.status === 404;
        const invisibleId = randomUUID();
        // Unknown and known-but-foreign delivery IDs expose the same 404 domain
        // code and never leak a receipt, check, identity or pending-review state.
        for (const requestId of [firstDelivery, invisibleId]) {
            await assert.rejects(saveReport({ ...report, requestId }, outsider.id), notFound);
            await assert.rejects(getEligibleSecurityGrantSignals(requestId, outsider.id), notFound);
            await assert.rejects(createSecurityGrant(requestId, [signal.id], outsider.id), notFound);
        }
        await assert.rejects(getReviewSession({ reviewSessionId: first.id }, outsider.id), notFound);

        // Report is accepted only for the joined session owner, and exact
        // first-write replay is non-mutating while the session is still open.
        const accepted = await saveReport(report, owner.id);
        assert.equal(accepted.isReported, true);
        assert.deepEqual(await saveReport(report, owner.id), accepted);

        const [warning] = await db
            .insert(ReviewLifecycleIntents_Table)
            .values({
                userId: owner.id,
                reviewSessionId: first.id,
                signalDeliveryId: firstDelivery,
                kind: 'ordinary-withheld',
                idempotencyKey: randomUUID(),
                payloadFingerprint: 'a'.repeat(64),
                scopeFingerprint: 'b'.repeat(64),
                state: 'warned',
                affectedCount: 1,
                scopePaths: ['projectContext.languages'],
            })
            .returning({ id: ReviewLifecycleIntents_Table.id });
        assert.ok(warning);

        await db.update(ReviewSessions_Table).set({ status: 'cancelled' }).where(eq(ReviewSessions_Table.id, first.id));
        // Closing a review cannot release its used account-wide issuance key.
        await assert.rejects(
            createDelivery(second.id, sharedKey),
            (error: unknown) => sqlState(error) === '23505',
            'a different review cannot reuse an issuance key for this owner',
        );
        await assert.rejects(
            createDelivery(second.id, randomUUID(), outsider.id),
            (error: unknown) => sqlState(error) === '23514',
            'direct DB writers cannot spoof the session owner in the derived ledger',
        );

        const [frozen] = await db
            .insert(ReviewSessions_Table)
            .values({
                userId: owner.id,
                createdTier: 'premium',
                visibility: 'private',
                selectionCount: 1,
                selectionSnapshot: { filters: {} },
            })
            .returning({ id: ReviewSessions_Table.id });
        assert.ok(frozen);
        const [assignment] = await db
            .insert(ReviewAgentAssignments_Table)
            .values({
                reviewSessionId: frozen.id,
                slot: 1,
                startPosition: 0,
                endPosition: 1,
                nextPosition: 0,
            })
            .returning({ id: ReviewAgentAssignments_Table.id });
        assert.ok(assignment);
        const assignedDelivery = await createDelivery(frozen.id, randomUUID(), owner.id, assignment.id);

        // The assignment's same-review FK must not obstruct parent-session CASCADE.
        await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.id, frozen.id));
        await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.id, first.id));

        const remainingWarnings = await db
            .select({ id: ReviewLifecycleIntents_Table.id })
            .from(ReviewLifecycleIntents_Table)
            .where(eq(ReviewLifecycleIntents_Table.id, warning.id));
        assert.equal(remainingWarnings.length, 0, 'session deletion must cascade linked lifecycle intents');
        const missing = await db
            .select({ id: SignalDeliveries_Table.id })
            .from(SignalDeliveries_Table)
            .where(inArray(SignalDeliveries_Table.id, [firstDelivery, assignedDelivery]));
        assert.equal(missing.length, 0);
        const orphanedChecks = await db
            .select({ id: ReviewChecks_Table.id })
            .from(ReviewChecks_Table)
            .where(inArray(ReviewChecks_Table.signalDeliveryId, [firstDelivery, assignedDelivery]));
        assert.equal(orphanedChecks.length, 0);
        const orphanedKeys = await db
            .select({ id: SignalDeliveryOwnerKeys_Table.signalDeliveryId })
            .from(SignalDeliveryOwnerKeys_Table)
            .where(inArray(SignalDeliveryOwnerKeys_Table.signalDeliveryId, [firstDelivery, assignedDelivery]));
        assert.equal(orphanedKeys.length, 0);

        // An unrelated review belonging to the same owner remains intact.
        const remaining = await db
            .select({ id: ReviewSessions_Table.id })
            .from(ReviewSessions_Table)
            .where(eq(ReviewSessions_Table.id, second.id));
        assert.equal(remaining.length, 1);
    } finally {
        await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.userId, owner.id));
        await db.delete(Signals_Table).where(eq(Signals_Table.id, signal.id));
        await db.delete(Users_Table).where(
            inArray(
                Users_Table.id,
                users.map(({ id }) => id),
            ),
        );
    }
});
