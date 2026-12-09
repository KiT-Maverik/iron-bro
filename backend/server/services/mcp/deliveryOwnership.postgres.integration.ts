import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import {
    ReviewAgentAssignments_Table,
    ReviewChecks_Table,
    ReviewSessions_Table,
    SignalDeliveries_Table,
    SignalDeliveryOwnerKeys_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';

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
            reporter: null,
        })
        .returning({ id: Signals_Table.id });
    assert.ok(signal);

    const [first, second] = await db
        .insert(ReviewSessions_Table)
        .values(
            [0, 1].map(() => ({ userId: owner.id, createdTier: 'premium' as const, visibility: 'private' as const })),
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
            await tx.insert(ReviewChecks_Table).values({
                signalDeliveryId: delivery.id,
                signalId: signal.id,
            });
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
