import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { seedClaimedTestIronbro } from './claimedAgent.fixture.js';
import { asc, eq } from 'drizzle-orm';
import { mcpApiBase, mcpApiRoutes } from '@iron-bro/api/mcp';
import {
    StartReviewApi_Response_Schema,
    NextBatchApi_Response_Schema,
    GetCurrentReviewSessionApi_Response_Schema,
    GetPendingSignalsApi_Response_Schema,
    ReportApi_Response_Schema,
} from '@iron-bro/contracts/api';
import {
    Users_Table,
    Signals_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    Subscriptions_Table,
    SignalDeliveries_Table,
    SignalDeliveryOwnerKeys_Table,
    ReviewChecks_Table,
    ReviewSessionStatistics_Table,
    ReviewSessions_Table,
    ContributionRestrictions_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import {
    startReviewRouter,
    nextBatchRouter,
    getCurrentReviewSessionRouter,
    getPendingSignalsRouter,
    closeReviewRouter,
    getReviewSessionRouter,
} from '../../routes/mcp/reviewSessions/reviewSessions.js';
import { reportRouter } from '../../routes/mcp/report/report.js';
import { recordReviewIssuance } from './reviewSessionStatistics.service.js';

if (!process.env.DATABASE_URL) throw new Error('Postgres integration tests require DATABASE_URL');

let freeUser: string;
let paidUser: string;
let setId: string;
let seededSignalIds: string[];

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

/** Recovery is a read: receipts, check rows and persisted statistics must be identical. */
async function recoverySnapshot(reviewSessionId: string) {
    const deliveries = await db
        .select({ id: SignalDeliveries_Table.id, isReported: SignalDeliveries_Table.isReported })
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId))
        .orderBy(asc(SignalDeliveries_Table.id));
    const checks = await db
        .select({
            id: ReviewChecks_Table.id,
            checkStatus: ReviewChecks_Table.checkStatus,
            servedAt: ReviewChecks_Table.servedAt,
        })
        .from(ReviewChecks_Table)
        .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId))
        .orderBy(asc(ReviewChecks_Table.id));
    const counters = await db
        .select()
        .from(ReviewSessionStatistics_Table)
        .where(eq(ReviewSessionStatistics_Table.reviewSessionId, reviewSessionId))
        .orderBy(asc(ReviewSessionStatistics_Table.parameter), asc(ReviewSessionStatistics_Table.value));
    return { deliveries, checks, counters };
}

function appFor(userId: string) {
    const app = express();
    app.use(express.json());
    // Test-only verified identity injection; production authenticateMcp is
    // separately enforced at the backend router boundary.
    app.use(mcpApiBase, (req, _res, next) => {
        Object.assign(req, { mcpUserId: userId });
        next();
    });
    app.use(
        mcpApiBase,
        startReviewRouter,
        nextBatchRouter,
        getCurrentReviewSessionRouter,
        getPendingSignalsRouter,
        closeReviewRouter,
        getReviewSessionRouter,
        reportRouter,
    );
    return app;
}

before(async () => {
    const users = await db
        .insert(Users_Table)
        .values([
            { authIssuer: 'review-first-integration', authSubject: randomUUID() },
            { authIssuer: 'review-first-integration', authSubject: randomUUID() },
        ])
        .returning({ id: Users_Table.id });
    [freeUser, paidUser] = users.map(({ id }) => id);
    await Promise.all(users.map(({ id }) => seedClaimedTestIronbro(id)));
    await db.insert(Subscriptions_Table).values({
        userId: paidUser,
        provider: 'review-first-integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
    // UUID order is deliberately the reverse of category/index selection order.
    // A test comparing sorted arrays would fail to detect the original regression.
    const descendingIds = Array.from({ length: 12 }, () => randomUUID())
        .sort()
        .reverse();
    const signals = await db
        .insert(Signals_Table)
        .values(
            Array.from({ length: 12 }, (_, i) => ({
                id: descendingIds[i]!,
                slug: `mcp-protocol-integration-${i}-${randomUUID()}`,
                name: `Review protocol test signal ${i}`,
                summary: 'A narrow integration fixture for review-first issuance',
                source: 'human' as const,
                category: 'CDQ' as const,
                areas: ['backend'] as const,
                languages: ['typescript'],
                problem: 'Verify an integration-only problem',
                consequences: 'Test consequences',
                detection: 'Inspect this test fixture',
                recommendations: 'No production changes required',
                exceptions: 'Only a protocol fixture',
                reporter: null,
            })),
        )
        .returning({ id: Signals_Table.id });
    seededSignalIds = signals.map(({ id }) => id);
    const [set] = await db
        .insert(SignalSets_Table)
        .values({
            slug: `mcp-protocol-${randomUUID()}`,
            name: 'Review-first integration collection',
            type: 'dynamic',
        })
        .returning({ id: SignalSets_Table.id });
    setId = set!.id;
    await db.insert(SignalSetMembers_Table).values(signals.map(({ id }) => ({ setId, signalId: id })));
});

after(async () => {
    await closeDatabaseConnection();
});

test('sequential MCP start, replay, pending recovery and report gate use original request IDs', async () => {
    const app = appFor(freeUser);
    const request = { setId, selectionLimit: 2, batchSize: 10, idempotencyKey: randomUUID() };
    const invalid = await supertest(app)
        .post(mcpApiRoutes.startReview)
        .send({ ...request, batchSize: 1 });
    assert.equal(invalid.status, 400);
    const created = await supertest(app).post(mcpApiRoutes.startReview).send(request);
    assert.equal(created.status, 200, JSON.stringify(created.body));
    const first = StartReviewApi_Response_Schema.parse(created.body);
    assert.equal(first.mode, 'sequential');
    assert.equal(first.signals?.length, 2);
    assert.ok(first.requestId);
    assert.equal(first.assignments.length, 0);
    assert.equal(first.progress.total, 2);
    assert.equal(first.progress.issued, 2);
    const replay = await supertest(app).post(mcpApiRoutes.startReview).send(request);
    assert.equal(replay.status, 200);
    assert.equal(replay.body.requestId, first.requestId);
    assert.equal(replay.body.reviewSessionId, first.reviewSessionId);

    const summary = await supertest(app).post(mcpApiRoutes.getCurrentReviewSession).send({});
    assert.equal(summary.status, 200);
    assert.equal(GetCurrentReviewSessionApi_Response_Schema.parse(summary.body).review?.issued, 2);
    assert.equal(JSON.stringify(summary.body).includes(first.requestId!), false);

    const nextIntent = { reviewSessionId: first.reviewSessionId, idempotencyKey: randomUUID() };
    const blocked = await supertest(app).post(mcpApiRoutes.nextBatch).send(nextIntent);
    assert.equal(blocked.status, 409);
    assert.equal(blocked.body.code, 'REPORT_REQUIRED');
    const issuedIds = first.signals!.map((signal) => signal.id);
    assert.deepEqual(issuedIds, seededSignalIds.slice(0, 2), 'category/index order must be frozen');
    assert.notDeepEqual(issuedIds, [...issuedIds].sort(), 'fixture must differ from UUID sort order');
    const beforeRecovery = await recoverySnapshot(first.reviewSessionId);
    const pending = await supertest(app).post(mcpApiRoutes.getPendingSignals).send({
        reviewSessionId: first.reviewSessionId,
    });
    assert.equal(pending.status, 200);
    const pendingBody = GetPendingSignalsApi_Response_Schema.parse(pending.body);
    assert.equal(pendingBody.deliveries.length, 1);
    assert.equal(pendingBody.deliveries[0]?.requestId, first.requestId);
    assert.deepEqual(
        pendingBody.deliveries[0]?.signals.map((signal) => signal.id),
        issuedIds,
        'pending recovery must preserve the original issued order without sorting either array',
    );
    assert.deepEqual(
        await recoverySnapshot(first.reviewSessionId),
        beforeRecovery,
        'recovery must not mutate delivery, served check, or statistics rows',
    );

    const disclosed = await supertest(app)
        .post(mcpApiRoutes.report)
        .send({
            requestId: first.requestId,
            projectContext: context,
            checks: first.signals!.map(({ id }) => skipped(id)),
        });
    assert.equal(disclosed.status, 200, JSON.stringify(disclosed.body));
    assert.equal(ReportApi_Response_Schema.parse(disclosed.body).isReported, true);
    const completed = await supertest(app).post(mcpApiRoutes.nextBatch).send(nextIntent);
    assert.equal(completed.status, 200, JSON.stringify(completed.body));
    assert.equal(NextBatchApi_Response_Schema.parse(completed.body).status, 'complete');
    assert.deepEqual(completed.body.signals, []);
    const now = await supertest(app).post(mcpApiRoutes.getCurrentReviewSession).send({});
    assert.deepEqual(GetCurrentReviewSessionApi_Response_Schema.parse(now.body), { review: null });
});

test('ten agent distributed start issues nothing and assignment-scoped reads never cross an owner', async () => {
    const app = appFor(paidUser);
    const stranger = appFor(freeUser);
    const request = {
        setId,
        selectionLimit: 10,
        batchSize: 10,
        parallelAgents: 10,
        idempotencyKey: randomUUID(),
    };
    const created = await supertest(app).post(mcpApiRoutes.startReview).send(request);
    assert.equal(created.status, 200, JSON.stringify(created.body));
    const first = StartReviewApi_Response_Schema.parse(created.body);
    assert.equal(first.mode, 'distributed');
    assert.equal(first.assignments.length, 10);
    assert.equal(first.progress.total, 10);
    assert.equal(first.progress.issued, 0);
    assert.equal(first.requestId, undefined);
    assert.equal(first.signals, undefined);
    assert.equal(
        first.progress.assignments.every(
            (assignment) => assignment.status === 'not_started' && assignment.nextBatchAvailable,
        ),
        true,
    );
    for (const handle of first.assignments) {
        assert.ok(handle.command.includes(first.reviewSessionId));
        assert.ok(handle.command.includes(handle.agentAssignmentId));
        assert.equal(handle.command.includes('Bearer '), false);
    }
    assert.equal(JSON.stringify(first.progress).includes('"signalId"'), false);
    assert.equal(JSON.stringify(first.progress).includes('"requestId"'), false);

    const [zero] = await db
        .select({ count: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, first.reviewSessionId))
        .limit(1);
    assert.equal(zero, undefined, 'distributed start must not serve any check');
    const replay = await supertest(app).post(mcpApiRoutes.startReview).send(request);
    assert.equal(replay.status, 200);
    assert.deepEqual(replay.body.assignments, first.assignments);

    const missingScope = await supertest(app).post(mcpApiRoutes.getPendingSignals).send({
        reviewSessionId: first.reviewSessionId,
    });
    assert.equal(missingScope.status, 400);
    assert.equal(missingScope.body.code, 'ASSIGNMENT_REQUIRED');
    const foreign = await supertest(stranger).post(mcpApiRoutes.getPendingSignals).send({
        reviewSessionId: first.reviewSessionId,
        agentAssignmentId: first.assignments[0]!.agentAssignmentId,
    });
    assert.equal(foreign.status, 404);

    const assignment = first.assignments[0]!.agentAssignmentId;
    const nextIntent = {
        reviewSessionId: first.reviewSessionId,
        agentAssignmentId: assignment,
        idempotencyKey: randomUUID(),
    };
    const issued = await supertest(app).post(mcpApiRoutes.nextBatch).send(nextIntent);
    assert.equal(issued.status, 200, JSON.stringify(issued.body));
    const delivery = NextBatchApi_Response_Schema.parse(issued.body);
    assert.equal(delivery.status, 'delivery');
    assert.equal(delivery.signals.length, 1);
    assert.ok(delivery.requestId);
    const repeated = await supertest(app).post(mcpApiRoutes.nextBatch).send(nextIntent);
    assert.equal(repeated.status, 200);
    assert.equal(repeated.body.requestId, delivery.requestId);

    const pending = await supertest(app).post(mcpApiRoutes.getPendingSignals).send({
        reviewSessionId: first.reviewSessionId,
        agentAssignmentId: assignment,
    });
    assert.equal(pending.status, 200);
    const recovered = GetPendingSignalsApi_Response_Schema.parse(pending.body);
    assert.equal(recovered.deliveries[0]?.requestId, delivery.requestId);
    assert.equal(recovered.deliveries[0]?.signals[0]?.id, delivery.signals[0]?.id);
    const other = await supertest(app).post(mcpApiRoutes.getPendingSignals).send({
        reviewSessionId: first.reviewSessionId,
        agentAssignmentId: first.assignments[1]!.agentAssignmentId,
    });
    assert.equal(other.status, 200);
    assert.deepEqual(other.body.deliveries, []);

    const reported = await supertest(app)
        .post(mcpApiRoutes.report)
        .send({
            requestId: delivery.requestId,
            projectContext: context,
            checks: [skipped(delivery.signals[0]!.id)],
        });
    assert.equal(reported.status, 200);
    const terminal = await supertest(app)
        .post(mcpApiRoutes.nextBatch)
        .send({
            ...nextIntent,
            idempotencyKey: randomUUID(),
        });
    assert.equal(terminal.status, 200);
    assert.equal(terminal.body.status, 'complete');

    const closed = await supertest(app).post(mcpApiRoutes.closeReview).send({
        reviewSessionId: first.reviewSessionId,
        idempotencyKey: randomUUID(),
    });
    assert.equal(closed.status, 200, JSON.stringify(closed.body));
    assert.equal(closed.body.review.status, 'cancelled');
    const [penalty] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, paidUser))
        .limit(1);
    assert.equal(penalty, undefined, 'unused assignments cannot impose a contribution penalty');
});

test('High Ground creation and restriction-safe recovery work without any paid subscription', async () => {
    const [owner] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'review-first-high-ground', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(owner);
    await seedClaimedTestIronbro(owner.id);
    const app = appFor(owner.id);
    const request = { setId, selectionLimit: 12, batchSize: 10, idempotencyKey: randomUUID() };
    const started = await supertest(app).post(mcpApiRoutes.startReview).send(request);
    assert.equal(started.status, 200, JSON.stringify(started.body));
    const first = StartReviewApi_Response_Schema.parse(started.body);
    assert.equal(first.mode, 'sequential');
    assert.equal(first.signals?.length, 10);
    assert.equal(first.progress.pendingDeliveries, 1);
    const [session] = await db
        .select({ createdTier: ReviewSessions_Table.createdTier })
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, first.reviewSessionId));
    assert.equal(session?.createdTier, 'premium', 'a new account has High Ground capabilities without billing');

    await db.insert(ContributionRestrictions_Table).values({
        userId: owner.id,
        expiresAt: new Date(Date.now() + 86_400_000),
    });
    const replay = await supertest(app).post(mcpApiRoutes.startReview).send(request);
    assert.equal(replay.status, 200, JSON.stringify(replay.body));
    assert.equal(replay.body.requestId, first.requestId, 'creation retry survives subsequent restriction');
    const initialNext = await supertest(app).post(mcpApiRoutes.nextBatch).send({
        reviewSessionId: first.reviewSessionId,
        idempotencyKey: randomUUID(),
    });
    assert.equal(initialNext.status, 409);
    assert.equal(initialNext.body.code, 'REPORT_REQUIRED');

    const firstReport = await supertest(app)
        .post(mcpApiRoutes.report)
        .send({
            requestId: first.requestId,
            projectContext: context,
            checks: first.signals!.map(({ id }) => skipped(id)),
        });
    assert.equal(firstReport.status, 200, JSON.stringify(firstReport.body));
    const next = await supertest(app).post(mcpApiRoutes.nextBatch).send({
        reviewSessionId: first.reviewSessionId,
        idempotencyKey: randomUUID(),
    });
    assert.equal(next.status, 200, JSON.stringify(next.body));
    const second = NextBatchApi_Response_Schema.parse(next.body);
    assert.equal(second.status, 'delivery');
    assert.equal(second.signals.length, 2);
    assert.equal(second.progress.pendingDeliveries, 1);
    const secondReport = await supertest(app)
        .post(mcpApiRoutes.report)
        .send({
            requestId: second.requestId,
            projectContext: context,
            checks: second.signals.map(({ id }) => skipped(id)),
        });
    assert.equal(secondReport.status, 200, JSON.stringify(secondReport.body));
    const terminal = await supertest(app).post(mcpApiRoutes.nextBatch).send({
        reviewSessionId: first.reviewSessionId,
        idempotencyKey: randomUUID(),
    });
    assert.equal(terminal.status, 200, JSON.stringify(terminal.body));
    assert.equal(terminal.body.status, 'complete');
});

test('pre-v2 pending deliveries without frozen positions recover with a stable timestamp fallback', async () => {
    const [owner] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'review-legacy-recovery', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(owner);
    await seedClaimedTestIronbro(owner.id);
    const [review] = await db
        .insert(ReviewSessions_Table)
        .values({ userId: owner.id, createdTier: 'premium', visibility: 'private' })
        .returning({ id: ReviewSessions_Table.id });
    assert.ok(review);
    const deliveryKey = randomUUID();
    const [delivery] = await db.transaction(async (tx) => {
        const [created] = await tx
            .insert(SignalDeliveries_Table)
            .values({
                reviewSessionId: review.id,
                idempotencyKey: deliveryKey,
                issuanceFingerprint: 'a'.repeat(64),
                isPremium: true,
            })
            .returning({ id: SignalDeliveries_Table.id });
        if (created)
            await tx.insert(SignalDeliveryOwnerKeys_Table).values({
                userId: owner.id,
                idempotencyKey: deliveryKey,
                signalDeliveryId: created.id,
            });
        return [created];
    });
    assert.ok(delivery);
    // Both IDs also appear in other frozen sessions. Joining only by signalId
    // would accidentally borrow their positions or duplicate the legacy rows.
    const expected = [seededSignalIds[1]!, seededSignalIds[0]!];
    await db.transaction(async (tx) => {
        await tx.insert(ReviewChecks_Table).values(
            expected.map((signalId, index) => ({
                signalDeliveryId: delivery.id,
                signalId,
                servedAt: new Date(Date.parse('2026-01-01T00:00:00.000Z') + index * 1000),
            })),
        );
        await recordReviewIssuance(tx, review.id, expected);
    });
    const beforeRecovery = await recoverySnapshot(review.id);
    const send = () =>
        supertest(appFor(owner.id)).post(mcpApiRoutes.getPendingSignals).send({ reviewSessionId: review.id });
    for (let attempt = 0; attempt < 2; attempt++) {
        const response = await send();
        assert.equal(response.status, 200, JSON.stringify(response.body));
        const recovered = GetPendingSignalsApi_Response_Schema.parse(response.body);
        assert.equal(recovered.deliveries.length, 1);
        assert.equal(recovered.deliveries[0]?.requestId, delivery.id);
        assert.deepEqual(
            recovered.deliveries[0]?.signals.map((signal) => signal.id),
            expected,
        );
    }
    assert.deepEqual(await recoverySnapshot(review.id), beforeRecovery, 'legacy recovery is read-only');
});
