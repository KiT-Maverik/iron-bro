import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { eq } from 'drizzle-orm';
import supertest from 'supertest';
import { mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    Users_Table,
    Signals_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalDeliveries_Table,
    ContributionRestrictions_Table,
} from '@iron-bro/db/restricted';

if (!process.env.DATABASE_URL) throw Error('PostgreSQL integration tests require DATABASE_URL');
process.env.IRON_BRO_INTERNAL_API_KEY = '0123456789abcdef0123456789abcdef';
const { db, closeDatabaseConnection } = await import('../../lib/postgres.js');
const { createApp } = await import('../../app.js');
const app = createApp();
const key = process.env.IRON_BRO_INTERNAL_API_KEY!;

const context = {
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
};
const skipped = (signalId: string) => ({
    signalId,
    checkStatus: 'skipped',
    finding: 'skipped',
    userVerdict: 'skipped',
    fixStatus: 'skipped',
    signalFeedback: 'not-evaluated',
});

after(async () => {
    await closeDatabaseConnection();
});

test('192/3 freeze with batchSize 20: one 64-signal agent gets 20+20+20+4; other agents stay unissued', async () => {
    const [owner] = await db
        .insert(Users_Table)
        .values({
            authIssuer: 'review-finalization-192',
            authSubject: randomUUID(),
        })
        .returning({ id: Users_Table.id });
    assert.ok(owner);
    const signals = await db
        .insert(Signals_Table)
        .values(
            Array.from({ length: 192 }, (_, i) => ({
                slug: `finalization-192-${i}-${randomUUID()}`,
                name: `Finalization test signal ${i}`,
                summary: 'An isolated distributed review acceptance fixture',
                source: 'human' as const,
                category: 'CDQ' as const,
                areas: ['backend'] as const,
                languages: ['typescript'],
                problem: 'Exercise exact-once assignment delivery',
                consequences: 'Test only',
                detection: 'An automated test',
                remediation: 'No action',
                exceptions: 'Integration-only fixture',
                reporter: null,
            })),
        )
        .returning({ id: Signals_Table.id });
    const [set] = await db
        .insert(SignalSets_Table)
        .values({
            slug: `finalization-192-${randomUUID()}`,
            name: 'Finalization 192/3 review fixture',
            type: 'dynamic',
        })
        .returning({ id: SignalSets_Table.id });
    assert.ok(set);
    await db.insert(SignalSetMembers_Table).values(signals.map((signal) => ({ setId: set.id, signalId: signal.id })));
    const send = (path: string, data: unknown) =>
        supertest(app).post(path).set('x-ironbro-internal-key', key).set('x-ironbro-user-id', owner.id).send(data);
    const start = await send(mcpApiRoutes.startReview, {
        setId: set.id,
        selectionLimit: 192,
        batchSize: 20,
        parallelAgents: 3,
        idempotencyKey: randomUUID(),
    });
    assert.equal(start.status, 200, JSON.stringify(start.body));
    assert.equal(start.body.mode, 'distributed');
    assert.equal(start.body.progress.total, 192);
    assert.equal(start.body.progress.issued, 0);
    assert.equal(start.body.assignments.length, 3);
    const session = start.body.reviewSessionId as string;
    const assignments = start.body.assignments as Array<{ agentAssignmentId: string }>;
    const pendingCount = () =>
        db
            .select({ id: SignalDeliveries_Table.id })
            .from(SignalDeliveries_Table)
            .where(eq(SignalDeliveries_Table.reviewSessionId, session));
    assert.equal((await pendingCount()).length, 0);

    const assigned = assignments[0]!.agentAssignmentId;
    const emitted = new Set<string>();
    const batchSizes = [20, 20, 20, 4];
    for (const [index, expectedSize] of batchSizes.entries()) {
        const intent = { reviewSessionId: session, agentAssignmentId: assigned, idempotencyKey: randomUUID() };
        const issued = await send(mcpApiRoutes.nextBatch, intent);
        assert.equal(issued.status, 200, JSON.stringify(issued.body));
        assert.equal(issued.body.status, 'delivery');
        assert.equal(issued.body.signals.length, expectedSize);
        const requestId = issued.body.requestId as string;
        for (const signal of issued.body.signals as Array<{ id: string }>) {
            assert.equal(emitted.has(signal.id), false, 'frozen partition cannot issue a duplicate');
            emitted.add(signal.id);
        }

        const retry = await send(mcpApiRoutes.nextBatch, intent);
        assert.equal(retry.status, 200);
        assert.equal(retry.body.requestId, requestId, 'same key replays original receipt');
        const pending = await send(mcpApiRoutes.getPendingSignals, {
            reviewSessionId: session,
            agentAssignmentId: assigned,
        });
        assert.equal(pending.status, 200);
        assert.equal(pending.body.deliveries[0]?.requestId, requestId, 'new chat recovers original requestId');
        const blocked = await send(mcpApiRoutes.nextBatch, {
            ...intent,
            idempotencyKey: randomUUID(),
        });
        assert.equal(blocked.status, 409);
        assert.equal(blocked.body.code, 'REPORT_REQUIRED');

        if (index === 0) {
            const unissued = await send(mcpApiRoutes.getPendingSignals, {
                reviewSessionId: session,
                agentAssignmentId: assignments[1]!.agentAssignmentId,
            });
            assert.equal(unissued.status, 200);
            assert.deepEqual(unissued.body.deliveries, [], 'independent assignment cannot see issued work');
        }

        const report = await send(mcpApiRoutes.report, {
            requestId,
            projectContext: context,
            checks: (issued.body.signals as Array<{ id: string }>).map(({ id }) => skipped(id)),
        });
        assert.equal(report.status, 200, JSON.stringify(report.body));
        assert.equal(report.body.isReported, true);
    }
    assert.equal(emitted.size, 64);
    assert.equal((await pendingCount()).length, 4);
    const complete = await send(mcpApiRoutes.nextBatch, {
        reviewSessionId: session,
        agentAssignmentId: assigned,
        idempotencyKey: randomUUID(),
    });
    assert.equal(complete.status, 200);
    assert.equal(complete.body.status, 'complete');
    const current = await send(mcpApiRoutes.getCurrentReviewSession, {});
    assert.equal(current.status, 200);
    assert.equal(current.body.review.issued, 64);
    assert.equal(current.body.review.notIssued, 128);
    assert.equal(JSON.stringify(current.body).includes('requestId'), false);

    const close = await send(mcpApiRoutes.closeReview, {
        reviewSessionId: session,
        idempotencyKey: randomUUID(),
    });
    assert.equal(close.status, 200, JSON.stringify(close.body));
    assert.equal(close.body.review.status, 'cancelled', 'unissued assignments are not artificial completed checks');
    const restriction = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner.id));
    assert.equal(restriction.length, 0, 'no restriction for frozen work never issued');
});
