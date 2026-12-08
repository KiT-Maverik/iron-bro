import assert from 'node:assert/strict';
import express from 'express';
import supertest from 'supertest';
import { mcpApiBase, mcpApiRoutes } from '@iron-bro/api/mcp';
import { GetThresholdsApi_Response_Schema, SetThresholdsApi_Response_Schema } from '@iron-bro/contracts/api';
import { getThresholdsRouter, setThresholdsRouter } from '../../routes/mcp/thresholds/thresholds.js';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { Users_Table, Subscriptions_Table, ThresholdRules_Table } from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { getThresholds, setThresholds } from './threshold.service.js';
import { McpHttpError } from './mcp.errors.js';
import { imposeAcceptedContributionRestriction } from '../contribution/contribution.service.js';

if (!process.env.DATABASE_URL) throw new Error('Threshold Postgres integration requires DATABASE_URL');

let owner: string;
let free: string;
const score = (threshold: number) => ({
    kind: 'score' as const,
    metric: 'rating' as const,
    operator: 'gte' as const,
    threshold,
});
const served = {
    kind: 'statistic' as const,
    parameter: 'delivery' as const,
    value: 'served',
    unit: 'count' as const,
    operator: 'gte' as const,
    threshold: 10,
};

before(async () => {
    const users = await db
        .insert(Users_Table)
        .values([0, 1].map(() => ({ authIssuer: 'threshold-policy-integration', authSubject: randomUUID() })))
        .returning({ id: Users_Table.id });
    owner = users[0]!.id;
    free = users[1]!.id;
    await db.insert(Subscriptions_Table).values({
        userId: owner,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
});
after(async () => {
    await closeDatabaseConnection();
});

test('High Ground owner policy is persistent, isolated, CAS-atomic and read-after-restriction stays available', async () => {
    assert.deepEqual(await getThresholds({}, owner), { revision: 0, rules: [] });
    assert.deepEqual(await getThresholds({}, free), { revision: 0, rules: [] });
    assert.deepEqual(await setThresholds({ expectedRevision: 0, rules: [score(-1.5)] }, free), {
        revision: 1,
        rules: [score(-1.5)],
    });
    assert.deepEqual(await setThresholds({ expectedRevision: 0, rules: [served, score(-1.5)] }, owner), {
        revision: 1,
        rules: [served, score(-1.5)],
    });
    assert.deepEqual(await getThresholds({}, free), { revision: 1, rules: [score(-1.5)] });
    assert.equal((await getThresholds({}, owner)).rules.length, 2);
    await assert.rejects(
        setThresholds({ expectedRevision: 0, rules: [] }, owner),
        (err: unknown) => err instanceof McpHttpError && err.status === 409,
    );
    assert.equal((await getThresholds({}, owner)).revision, 1);

    // Only one concurrent full replacement succeeds; loser cannot delete winner rules.
    const outcomes = await Promise.allSettled([
        setThresholds({ expectedRevision: 1, rules: [score(0.25)] }, owner),
        setThresholds({ expectedRevision: 1, rules: [score(0.75)] }, owner),
    ]);
    assert.equal(outcomes.filter((x) => x.status === 'fulfilled').length, 1);
    assert.equal(
        outcomes.filter((x) => x.status === 'rejected' && x.reason instanceof McpHttpError && x.reason.status === 409)
            .length,
        1,
    );
    const current = await getThresholds({}, owner);
    assert.equal(current.revision, 2);
    assert.equal(current.rules.length, 1);
    assert.deepEqual(await setThresholds({ expectedRevision: 2, rules: [] }, owner), { revision: 3, rules: [] });
    assert.deepEqual(await getThresholds({}, owner), { revision: 3, rules: [] });

    // Historical billing expiry does not remove High Ground write access.
    await db.update(Subscriptions_Table).set({ status: 'canceled' }).where(eq(Subscriptions_Table.userId, owner));
    assert.deepEqual(await setThresholds({ expectedRevision: 3, rules: [served] }, owner), {
        revision: 4,
        rules: [served],
    });

    // The same historical subscriber is denied once its contribution mode changes,
    // but may still read its last committed policy.
    await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, new Date()));
    await assert.rejects(
        setThresholds({ expectedRevision: 4, rules: [] }, owner),
        (err: unknown) => err instanceof McpHttpError && err.code === 'CONTRIBUTION_RESTRICTED',
    );
    assert.deepEqual(await getThresholds({}, owner), { revision: 4, rules: [served] });
});

test('PostgreSQL rejects invalid bucket pairs, nullable dimensions, and nonfinite/noninteger bounds', async () => {
    const bad = [
        { kind: 'statistic', parameter: 'delivery', value: 'checked', unit: 'count', threshold: 1 },
        { kind: 'statistic', parameter: 'delivery', value: 'served', unit: 'percent', threshold: 5 },
        { kind: 'statistic', parameter: 'signalFeedback', value: 'not-evaluated', unit: 'percent', threshold: 5 },
        { kind: 'statistic', parameter: 'finding', value: null, unit: 'count', threshold: 1 },
        { kind: 'score', parameter: null, value: null, unit: null, metric: null, threshold: 1 },
        { kind: 'score', parameter: null, value: null, unit: null, metric: 'rating', threshold: Infinity },
        { kind: 'score', parameter: null, value: null, unit: null, metric: 'rating', threshold: NaN },
    ];
    for (let i = 0; i < bad.length; i++) {
        const rule = bad[i]!;
        await assert.rejects(
            db.insert(ThresholdRules_Table).values({
                policyUserId: owner,
                position: 40 + i,
                kind: rule.kind as 'statistic' | 'score',
                parameter: (rule.parameter ?? null) as 'delivery' | 'finding' | 'signalFeedback' | null,
                value: rule.value,
                unit: (rule.unit ?? null) as 'count' | 'percent' | null,
                metric: 'metric' in rule ? (rule.metric as 'rating' | null) : null,
                operator: 'gte',
                threshold: rule.threshold,
            }),
        );
    }
    assert.deepEqual(await getThresholds({}, owner), { revision: 4, rules: [served] });
});

test('authenticated HTTP adapter preserves High Ground authorization, restriction and revision conflict', async () => {
    const [user] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'threshold-http-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(user);
    await db.insert(Subscriptions_Table).values({
        userId: user.id,
        provider: 'integration',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
    // Test-only identity injection matches the existing reviewSessions HTTP integration pattern.
    // The real authentication middleware is tested separately at the route boundary.
    const appFor = (identity: string) => {
        const app = express();
        app.use(express.json());
        app.use(mcpApiBase, (req, _res, next) => {
            Object.assign(req, { mcpUserId: identity });
            next();
        });
        app.use(mcpApiBase, getThresholdsRouter, setThresholdsRouter);
        return app;
    };
    const app = appFor(user.id);
    const initial = await supertest(app).post(mcpApiRoutes.getThresholds).send({});
    assert.equal(initial.status, 200);
    assert.deepEqual(GetThresholdsApi_Response_Schema.parse(initial.body), { revision: 0, rules: [] });
    const save = await supertest(app)
        .post(mcpApiRoutes.setThresholds)
        .send({ expectedRevision: 0, rules: [served, score(-0.5)] });
    assert.equal(save.status, 200);
    assert.deepEqual(SetThresholdsApi_Response_Schema.parse(save.body), {
        revision: 1,
        rules: [served, score(-0.5)],
    });
    const stale = await supertest(app).post(mcpApiRoutes.setThresholds).send({ expectedRevision: 0, rules: [] });
    assert.equal(stale.status, 409);
    assert.equal(stale.body.code, 'STALE_THRESHOLD_REVISION');
    const read = await supertest(app).post(mcpApiRoutes.getThresholds).send({});
    assert.deepEqual(read.body, save.body);
    const freeWrite = await supertest(appFor(free))
        .post(mcpApiRoutes.setThresholds)
        .send({ expectedRevision: 1, rules: [served] });
    assert.equal(freeWrite.status, 200);
    assert.deepEqual(freeWrite.body, { revision: 2, rules: [served] });
    await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, free, new Date()));
    const restrictedWrite = await supertest(appFor(free))
        .post(mcpApiRoutes.setThresholds)
        .send({ expectedRevision: 2, rules: [] });
    assert.equal(restrictedWrite.status, 403);
    assert.equal(restrictedWrite.body.code, 'CONTRIBUTION_RESTRICTED');
    assert.equal((await getThresholds({}, free)).revision, 2);
    const invalidPair = await supertest(app)
        .post(mcpApiRoutes.setThresholds)
        .send({ expectedRevision: 1, rules: [{ ...served, unit: 'percent' }] });
    assert.equal(invalidPair.status, 400);
    assert.equal(invalidPair.body.code, 'INVALID_ARGUMENTS');
    const clear = await supertest(app).post(mcpApiRoutes.setThresholds).send({ expectedRevision: 1, rules: [] });
    assert.equal(clear.status, 200);
    assert.deepEqual(clear.body, { revision: 2, rules: [] });
});

test('PostgreSQL rolls back the complete duplicate rule insert', async () => {
    const duplicate = {
        policyUserId: owner,
        kind: 'score' as const,
        metric: 'rating' as const,
        operator: 'gte' as const,
        threshold: -0.25,
    };
    await assert.rejects(
        db.transaction(async (tx) => {
            await tx.insert(ThresholdRules_Table).values([
                { ...duplicate, position: 0 },
                { ...duplicate, position: 1 },
            ]);
        }),
    );
    assert.deepEqual(await getThresholds({}, owner), { revision: 4, rules: [served] });
});

test('Consensus score thresholds persist through MCP service and reject out-of-range values', async () => {
    const [account] = await db
        .insert(Users_Table)
        .values({ authIssuer: 'consensus-threshold-integration', authSubject: randomUUID() })
        .returning({ id: Users_Table.id });
    assert.ok(account);
    const consensus = {
        kind: 'score' as const,
        metric: 'concordance' as const,
        operator: 'gte' as const,
        threshold: 75,
    };
    try {
        const saved = await setThresholds({ expectedRevision: 0, rules: [consensus] }, account.id);
        assert.deepEqual(saved, { revision: 1, rules: [consensus] });
        assert.deepEqual(await getThresholds({}, account.id), saved);
        const [row] = await db
            .select({ metric: ThresholdRules_Table.metric, threshold: ThresholdRules_Table.threshold })
            .from(ThresholdRules_Table)
            .where(eq(ThresholdRules_Table.policyUserId, account.id));
        assert.deepEqual(row, { metric: 'concordance', threshold: 75 });
        for (const invalid of [-0.01, 100.01, Number.POSITIVE_INFINITY]) {
            await assert.rejects(
                setThresholds({ expectedRevision: 1, rules: [{ ...consensus, threshold: invalid }] }, account.id),
            );
        }
        assert.deepEqual(await getThresholds({}, account.id), saved, 'rejected rules must not mutate history');
    } finally {
        await db.delete(Users_Table).where(eq(Users_Table.id, account.id));
    }
});
