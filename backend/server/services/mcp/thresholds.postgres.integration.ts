import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { Users_Table, Subscriptions_Table, ThresholdRules_Table } from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { getThresholds, setThresholds } from './threshold.service.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Threshold Postgres integration requires DATABASE_URL');

let owner: string;
let free: string;
const score = (threshold: number) => ({ kind: 'score' as const, metric: 'rating' as const,
    operator: 'gte' as const, threshold });
const served = { kind: 'statistic' as const, parameter: 'delivery' as const, value: 'served',
    unit: 'count' as const, operator: 'gte' as const, threshold: 10 };

before(async () => {
    const users = await db.insert(Users_Table).values(
        [0, 1].map(() => ({ authIssuer: 'threshold-policy-integration', authSubject: randomUUID() })),
    ).returning({ id: Users_Table.id });
    owner = users[0]!.id;
    free = users[1]!.id;
    await db.insert(Subscriptions_Table).values({
        userId: owner, provider: 'integration', providerSubscriptionId: randomUUID(),
        status: 'active', currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
});
after(async () => { await closeDatabaseConnection(); });

test('Premium owner policy is persistent, isolated, CAS-atomic, clearable and owner-readable after downgrade', async () => {
    assert.deepEqual(await getThresholds({}, owner), { revision: 0, rules: [] });
    assert.deepEqual(await getThresholds({}, free), { revision: 0, rules: [] });
    await assert.rejects(setThresholds({ expectedRevision: 0, rules: [score(-1.5)] }, free),
        (err: unknown) => err instanceof McpHttpError && err.code === 'PREMIUM_REQUIRED');
    assert.deepEqual(await setThresholds({ expectedRevision: 0, rules: [served, score(-1.5)] }, owner), {
        revision: 1, rules: [served, score(-1.5)],
    });
    assert.deepEqual(await getThresholds({}, free), { revision: 0, rules: [] });
    assert.equal((await getThresholds({}, owner)).rules.length, 2);
    await assert.rejects(setThresholds({ expectedRevision: 0, rules: [] }, owner),
        (err: unknown) => err instanceof McpHttpError && err.status === 409);
    assert.equal((await getThresholds({}, owner)).revision, 1);

    // Only one concurrent full replacement succeeds; loser cannot delete winner rules.
    const outcomes = await Promise.allSettled([
        setThresholds({ expectedRevision: 1, rules: [score(0.25)] }, owner),
        setThresholds({ expectedRevision: 1, rules: [score(0.75)] }, owner),
    ]);
    assert.equal(outcomes.filter((x) => x.status === 'fulfilled').length, 1);
    assert.equal(outcomes.filter((x) => x.status === 'rejected' &&
        x.reason instanceof McpHttpError && x.reason.status === 409).length, 1);
    const current = await getThresholds({}, owner);
    assert.equal(current.revision, 2);
    assert.equal(current.rules.length, 1);
    assert.deepEqual(await setThresholds({ expectedRevision: 2, rules: [] }, owner),
        { revision: 3, rules: [] });
    assert.deepEqual(await getThresholds({}, owner), { revision: 3, rules: [] });

    await db.update(Subscriptions_Table).set({ status: 'canceled' })
        .where(eq(Subscriptions_Table.userId, owner));
    await assert.rejects(setThresholds({ expectedRevision: 3, rules: [served] }, owner),
        (err: unknown) => err instanceof McpHttpError && err.code === 'PREMIUM_REQUIRED');
    assert.deepEqual(await getThresholds({}, owner), { revision: 3, rules: [] });
});

test('PostgreSQL rejects invalid bucket pairs, nullable dimensions, and nonfinite/noninteger bounds', async () => {
    const bad = [
        { kind: 'statistic', parameter: 'delivery', value: 'checked', unit: 'count', threshold: 1 },
        { kind: 'statistic', parameter: 'delivery', value: 'served', unit: 'percent', threshold: 5 },
        { kind: 'statistic', parameter: 'signalFeedback', value: 'not-evaluated', unit: 'percent', threshold: 5 },
        { kind: 'statistic', parameter: 'finding', value: null, unit: 'count', threshold: 1 },
        { kind: 'score', parameter: null, value: null, unit: null, metric: 'rating', threshold: Infinity },
        { kind: 'score', parameter: null, value: null, unit: null, metric: 'rating', threshold: NaN },
    ];
    for (let i = 0; i < bad.length; i++) {
        const rule = bad[i]!;
        await assert.rejects(db.insert(ThresholdRules_Table).values({
            policyUserId: owner, position: 40 + i,
            kind: rule.kind as 'statistic' | 'score',
            parameter: (rule.parameter ?? null) as 'delivery' | 'finding' | 'signalFeedback' | null,
            value: rule.value, unit: (rule.unit ?? null) as 'count' | 'percent' | null,
            metric: 'metric' in rule ? rule.metric as 'rating' : null,
            operator: 'gte', threshold: rule.threshold,
        }));
    }
    assert.deepEqual(await getThresholds({}, owner), { revision: 3, rules: [] });
});
