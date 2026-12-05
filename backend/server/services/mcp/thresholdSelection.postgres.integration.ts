import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { and, eq, inArray } from 'drizzle-orm';
import type { ThresholdRule } from '@iron-bro/contracts/mcp';
import {
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalStatistics_Table,
    Signals_Table,
    Subscriptions_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import {
    deliverFreeSignals,
    deliverPremiumSignals,
    deliverReviewSignals,
    deliverSampledSignals,
} from './mcp.service.js';
import { listReviewProfileSignals } from '../signals/reviewProfileSignals.service.js';
import { getThresholds, setThresholds } from './threshold.service.js';
import { buildThresholdPredicates } from './thresholdSelection.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Threshold selection integration requires a disposable DATABASE_URL');

let owner: string;
let another: string;
let free: string;
let setId: string;
let ids: string[] = [];

const score = (
    metric: 'weight' | 'rating' | 'performanceScore',
    operator: ThresholdRule['operator'],
    threshold: number,
): ThresholdRule => ({ kind: 'score', metric, operator, threshold });
const bucket = (
    parameter: 'delivery' | 'finding' | 'signalFeedback',
    value: string,
    unit: 'count' | 'percent',
    operator: ThresholdRule['operator'],
    threshold: number,
): ThresholdRule => ({ kind: 'statistic', parameter, value, unit, operator, threshold });
const matches = async (id: string, rules: ThresholdRule[]) => {
    const rows = await db
        .select({ id: Signals_Table.id })
        .from(Signals_Table)
        .where(and(eq(Signals_Table.id, id), ...buildThresholdPredicates(rules)));
    return rows.length === 1;
};
const input = (size = 1) => ({ idempotencyKey: randomUUID(), setId, size });

before(async () => {
    const users = await db
        .insert(Users_Table)
        .values([0, 1, 2].map(() => ({ authIssuer: 'threshold-selection-integration', authSubject: randomUUID() })))
        .returning({ id: Users_Table.id });
    [owner, another, free] = users.map((row) => row.id);
    await db.insert(Subscriptions_Table).values(
        [owner, another].map((userId) => ({
            userId,
            provider: 'integration',
            providerSubscriptionId: randomUUID(),
            status: 'active' as const,
            currentPeriodEnd: new Date(Date.now() + 86_400_000),
        })),
    );

    const suffix = randomUUID().replaceAll('-', '');
    const [set] = await db
        .insert(SignalSets_Table)
        .values({ slug: 'threshold-selection-' + suffix, name: 'Threshold selection fixture' })
        .returning({ id: SignalSets_Table.id });
    if (!set) throw new Error('Missing set fixture');
    setId = set.id;
    const rows = await db
        .insert(Signals_Table)
        .values(
            [-0.5, 1.25, 2.5].map((rating, index) => ({
                slug: `threshold-selection-${suffix}-${index}`,
                name: `Threshold signal ${index}`,
                summary: 'Private threshold test signal',
                source: 'human' as const,
                category: 'ARC' as const,
                areas: ['backend' as const],
                problem: 'Test problem',
                consequences: 'Test consequence',
                detection: 'Test detection',
                remediation: 'Test remediation',
                exceptions: 'Test exceptions',
                reporter: null,
                weight: index - 1,
                rating,
                performanceScore: rating,
            })),
        )
        .returning({ id: Signals_Table.id });
    ids = rows.map((row) => row.id);
    await db.insert(SignalSetMembers_Table).values(ids.map((signalId) => ({ setId, signalId })));
    await db.insert(SignalStatistics_Table).values([
        { signalId: ids[0]!, parameter: 'finding', value: 'not-found', count: 1 },
        { signalId: ids[0]!, parameter: 'finding', value: 'suspected', count: 2 },
        { signalId: ids[0]!, parameter: 'finding', value: 'withheld', count: 4 },
        { signalId: ids[0]!, parameter: 'signalFeedback', value: 'ok', count: 1 },
        { signalId: ids[0]!, parameter: 'signalFeedback', value: 'not-evaluated', count: 2 },
        { signalId: ids[0]!, parameter: 'signalFeedback', value: 'withheld', count: 4 },
        { signalId: ids[1]!, parameter: 'finding', value: 'withheld', count: 10 },
    ]);
});

after(async () => {
    try {
        if (setId) await db.delete(SignalSets_Table).where(eq(SignalSets_Table.id, setId));
        if (ids.length) await db.delete(Signals_Table).where(inArray(Signals_Table.id, ids));
        if (owner && another && free)
            await db.delete(Users_Table).where(inArray(Users_Table.id, [owner, another, free]));
    } finally {
        await closeDatabaseConnection();
    }
});

test('SQL comparisons honor all operators, signed scores and AND ranges', async () => {
    const id = ids[0]!;
    assert.equal(await matches(id, [score('rating', 'gte', -0.5), score('rating', 'lte', -0.5)]), true);
    assert.equal(await matches(id, [score('rating', 'gt', -0.5)]), false);
    assert.equal(await matches(id, [score('rating', 'lt', 0)]), true);
    assert.equal(await matches(id, [score('rating', 'eq', -0.5)]), true);
    assert.equal(await matches(id, [score('rating', 'neq', -0.5)]), false);
    assert.equal(await matches(id, [score('rating', 'gte', -0.49)]), false);
    for (const [op, bound, want] of [
        ['lt', 2, true],
        ['lte', 1, true],
        ['eq', 1, true],
        ['neq', 1, false],
        ['gte', 1, true],
        ['gt', 1, false],
    ] as const) {
        assert.equal(await matches(id, [bucket('finding', 'not-found', 'count', op, bound)]), want, op);
    }
    assert.equal(await matches(id, [bucket('delivery', 'served', 'count', 'eq', 0)]), true);
    assert.equal(
        await matches(id, [bucket('finding', 'not-found', 'count', 'gte', 1), score('rating', 'lt', -0.5)]),
        false,
    );
});

test('percent denominator excludes withheld and not-evaluated; 1/3 beats 33% without rounding', async () => {
    assert.equal(await matches(ids[0]!, [bucket('finding', 'not-found', 'percent', 'gt', 33)]), true);
    assert.equal(await matches(ids[0]!, [bucket('finding', 'not-found', 'percent', 'lt', 34)]), true);
    assert.equal(await matches(ids[0]!, [bucket('finding', 'not-found', 'percent', 'eq', 33)]), false);
    assert.equal(await matches(ids[0]!, [bucket('signalFeedback', 'ok', 'percent', 'eq', 100)]), true);
    assert.equal(await matches(ids[1]!, [bucket('finding', 'not-found', 'percent', 'eq', 0)]), true);
    assert.equal(await matches(ids[2]!, [bucket('finding', 'not-found', 'percent', 'gte', 1)]), false);
    assert.equal(await matches(ids[2]!, [bucket('finding', 'not-found', 'percent', 'lte', 0)]), true);
});

test('Premium issuance, review, sampling and search use eligible universe; Free bypasses', async () => {
    assert.deepEqual(await getThresholds({}, owner), { revision: 0, rules: [] });
    await setThresholds({ expectedRevision: 0, rules: [score('rating', 'gte', 1)] }, owner);
    await setThresholds({ expectedRevision: 0, rules: [score('rating', 'lte', 0)] }, another);
    const firstRequest = input();
    const first = await deliverPremiumSignals(firstRequest, owner);
    assert.equal(first.thresholds?.revision, 1);
    assert.equal(first.thresholds?.applied, true);
    assert.equal(first.pagination.totalMatches, 2);
    assert.equal(first.pagination.hasMore, true);
    assert.ok(first.pagination.nextCursor);
    assert.ok(!first.signals.some((s) => s.id === ids[0]));

    const ownerSearch = await listReviewProfileSignals({ setId, size: 10 }, owner);
    assert.equal(ownerSearch.totalCount, 2);
    assert.equal(ownerSearch.signals.length, 2);
    assert.equal(ownerSearch.thresholds?.revision, 1);
    const anotherSearch = await listReviewProfileSignals({ setId }, another);
    assert.equal(anotherSearch.totalCount, 1);
    assert.equal(anotherSearch.signals[0]?.id, ids[0]);
    const freeSearch = await listReviewProfileSignals({ setId }, free);
    assert.equal(freeSearch.totalCount, 3);
    assert.equal(freeSearch.thresholds, undefined);

    const freeDelivery = await deliverFreeSignals(input(10), owner);
    assert.equal(freeDelivery.pagination.totalMatches, 3);
    assert.equal(freeDelivery.signals.length, 3);
    const review = await deliverReviewSignals(input(10), owner, true, 'new');
    assert.equal(review.thresholds?.revision, 1);
    assert.equal(review.pagination.totalMatches, 2);
    assert.equal(review.signals.length, 2);
    for (const mode of ['random', 'balanced', 'unexplored', 'regression'] as const) {
        const batch = await deliverSampledSignals(input(10), owner, 'new', { mode, seed: randomUUID() });
        assert.equal(batch.sampling.candidateCount, 2, mode);
        assert.equal(batch.signals.length, 2, mode);
        assert.equal(batch.thresholds?.revision, 1, mode);
    }

    const [servedBefore] = await db
        .select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, first.signals[0]!.id),
                eq(SignalStatistics_Table.parameter, 'delivery'),
                eq(SignalStatistics_Table.value, 'served'),
            ),
        );
    await setThresholds({ expectedRevision: 1, rules: [score('rating', 'lte', 0)] }, owner);
    assert.deepEqual(
        await deliverPremiumSignals(firstRequest, owner),
        first,
        'original replay survives policy revision',
    );
    const [servedAfter] = await db
        .select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, first.signals[0]!.id),
                eq(SignalStatistics_Table.parameter, 'delivery'),
                eq(SignalStatistics_Table.value, 'served'),
            ),
        );
    assert.equal(servedBefore?.count, servedAfter?.count, 'no double-count on replay');

    await assert.rejects(
        deliverPremiumSignals({ ...input(), cursor: first.pagination.nextCursor! }, owner),
        (e: unknown) => e instanceof McpHttpError && e.code === 'INVALID_CURSOR',
    );
    const fresh = await deliverPremiumSignals(input(10), owner);
    assert.equal(fresh.pagination.totalMatches, 1);
    assert.equal(fresh.signals[0]?.id, ids[0]);
    assert.equal(fresh.thresholds?.revision, 2);

    await db.update(Subscriptions_Table).set({ status: 'canceled' }).where(eq(Subscriptions_Table.userId, owner));
    await assert.rejects(
        deliverPremiumSignals(input(), owner),
        (e: unknown) => e instanceof McpHttpError && e.code === 'PREMIUM_REQUIRED',
    );
    const downgraded = await listReviewProfileSignals({ setId }, owner);
    assert.equal(downgraded.totalCount, 3);
    assert.equal(downgraded.thresholds, undefined);
});
