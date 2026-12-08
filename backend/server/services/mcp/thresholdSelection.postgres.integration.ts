import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, after, test } from 'node:test';
import { and, eq, inArray } from 'drizzle-orm';
import type { ThresholdRule } from '@iron-bro/contracts/mcp';
import {
    SignalSets_Table,
    SignalSetMembers_Table,
    PrivateSignalSets_Table,
    PrivateSignalSetMembers_Table,
    SignalStatistics_Table,
    SignalSetStatistics_Table,
    Signals_Table,
    Subscriptions_Table,
    Users_Table,
    ThresholdPolicies_Table,
    ThresholdRules_Table,
    ReviewProfiles_Table,
    ReviewSessions_Table,
    ReviewSessionStatistics_Table,
    ReviewChecks_Table,
    SignalDeliveries_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import {
    deliverFreeSignals,
    deliverPremiumSignals,
    deliverReviewSignals,
    deliverSampledSignals,
} from './legacyIssuance.test.js';
import { listReviewProfileSignals } from '../signals/reviewProfileSignals.service.js';
import { getThresholds, setThresholds } from './threshold.service.js';
import { saveReviewProfile } from './reviewProfile.service.js';
import { buildThresholdPredicates } from './thresholdSelection.js';
import { McpHttpError } from './mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Threshold selection integration requires a disposable DATABASE_URL');

let owner: string;
let another: string;
let free: string;
let setId: string;
let ids: string[] = [];

// All identifiers are created by this suite; never use a table-wide cleanup.
// Capture issued IDs as they are returned, including reviews created with "new".
const fixtures = {
    users: [] as string[],
    subscriptions: [] as string[],
    publicSets: [] as string[],
    signals: [] as string[],
    privateSets: [] as string[],
    reviewProfiles: [] as string[],
    deliveries: [] as string[],
    reviews: [] as string[],
};
const trackDelivery = <T extends { requestId: string; reviewSessionId?: string }>(receipt: T): T => {
    fixtures.deliveries.push(receipt.requestId);
    if (receipt.reviewSessionId) fixtures.reviews.push(receipt.reviewSessionId);
    return receipt;
};

const score = (
    metric: 'weight' | 'rating' | 'performanceScore' | 'concordance',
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
    fixtures.users = users.map((row) => row.id);
    const subscriptions = await db
        .insert(Subscriptions_Table)
        .values(
            [owner, another].map((userId) => ({
                userId,
                provider: 'integration',
                providerSubscriptionId: randomUUID(),
                status: 'active' as const,
                currentPeriodEnd: new Date(Date.now() + 86_400_000),
            })),
        )
        .returning({ id: Subscriptions_Table.id });
    fixtures.subscriptions = subscriptions.map((row) => row.id);

    const suffix = randomUUID().replaceAll('-', '');
    const [set] = await db
        .insert(SignalSets_Table)
        .values({ slug: 'threshold-selection-' + suffix, name: 'Threshold selection fixture' })
        .returning({ id: SignalSets_Table.id });
    if (!set) throw new Error('Missing set fixture');
    setId = set.id;
    fixtures.publicSets.push(set.id);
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
                languages: [index === 0 ? 'javascript' : index === 1 ? 'typescript' : 'python'],
                problem: 'Test problem',
                consequences: 'Test consequence',
                detection: 'Test detection',
                recommendations: 'Test remediation',
                exceptions: 'Test exceptions',
                reporter: null,
                weight: index - 1,
                rating,
                performanceScore: rating,
            })),
        )
        .returning({ id: Signals_Table.id });
    ids = rows.map((row) => row.id);
    fixtures.signals = [...ids];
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

/**
 * Local test:postgres can point at a persistent developer DB, not just CI's
 * ephemeral instance. Delete only our generated rows in reverse FK order.
 * Tracked deliveries own their review_checks; review_sessions own their
 * review_session_statistics; individual signals own signal_statistics.
 * The category index allocator is monotonic by design: do NOT rewind its
 * shared counter (that could collide with another writer's signal index).
 */
after(async () => {
    try {
        const unique = (values: string[]) => [...new Set(values)];
        await db.transaction(async (tx) => {
            const deliveryIds = unique(fixtures.deliveries);
            const reviewIds = unique(fixtures.reviews);
            const privateSetIds = unique(fixtures.privateSets);
            const profileIds = unique(fixtures.reviewProfiles);
            const userIds = unique(fixtures.users);
            const signalIds = unique(fixtures.signals);
            const publicSetIds = unique(fixtures.publicSets);

            // Save IDs of dependent rows to assert their deletion, too.
            const checks = deliveryIds.length
                ? await tx
                      .select({ id: ReviewChecks_Table.id })
                      .from(ReviewChecks_Table)
                      .where(inArray(ReviewChecks_Table.signalDeliveryId, deliveryIds))
                : [];
            const ruleIds = userIds.length
                ? await tx
                      .select({ id: ThresholdRules_Table.id })
                      .from(ThresholdRules_Table)
                      .where(inArray(ThresholdRules_Table.policyUserId, userIds))
                : [];

            if (deliveryIds.length)
                await tx.delete(SignalDeliveries_Table).where(inArray(SignalDeliveries_Table.id, deliveryIds));
            if (reviewIds.length)
                await tx.delete(ReviewSessions_Table).where(inArray(ReviewSessions_Table.id, reviewIds));
            if (profileIds.length)
                await tx.delete(ReviewProfiles_Table).where(inArray(ReviewProfiles_Table.id, profileIds));

            if (userIds.length) {
                await tx.delete(ThresholdRules_Table).where(inArray(ThresholdRules_Table.policyUserId, userIds));
                await tx.delete(ThresholdPolicies_Table).where(inArray(ThresholdPolicies_Table.userId, userIds));
            }
            if (privateSetIds.length) {
                await tx
                    .delete(PrivateSignalSetMembers_Table)
                    .where(inArray(PrivateSignalSetMembers_Table.setId, privateSetIds));
                await tx.delete(PrivateSignalSets_Table).where(inArray(PrivateSignalSets_Table.id, privateSetIds));
            }
            if (publicSetIds.length)
                await tx.delete(SignalSetMembers_Table).where(inArray(SignalSetMembers_Table.setId, publicSetIds));
            if (signalIds.length) await tx.delete(Signals_Table).where(inArray(Signals_Table.id, signalIds));
            if (publicSetIds.length)
                await tx.delete(SignalSets_Table).where(inArray(SignalSets_Table.id, publicSetIds));
            if (fixtures.subscriptions.length)
                await tx.delete(Subscriptions_Table).where(inArray(Subscriptions_Table.id, fixtures.subscriptions));
            if (userIds.length) await tx.delete(Users_Table).where(inArray(Users_Table.id, userIds));

            // The teardown is itself a real-Postgres regression assertion.
            // Every check is ID-scoped; no existing catalog or account is touched.
            const assertMissing = async (label: string, rows: Promise<unknown[]>) =>
                assert.equal((await rows).length, 0, label);
            if (deliveryIds.length)
                await assertMissing(
                    'fixture deliveries',
                    tx
                        .select({ id: SignalDeliveries_Table.id })
                        .from(SignalDeliveries_Table)
                        .where(inArray(SignalDeliveries_Table.id, deliveryIds)),
                );
            if (checks.length)
                await assertMissing(
                    'fixture review checks',
                    tx
                        .select({ id: ReviewChecks_Table.id })
                        .from(ReviewChecks_Table)
                        .where(
                            inArray(
                                ReviewChecks_Table.id,
                                checks.map((r) => r.id),
                            ),
                        ),
                );
            if (reviewIds.length) {
                await assertMissing(
                    'fixture review sessions',
                    tx
                        .select({ id: ReviewSessions_Table.id })
                        .from(ReviewSessions_Table)
                        .where(inArray(ReviewSessions_Table.id, reviewIds)),
                );
                await assertMissing(
                    'fixture review session statistics',
                    tx
                        .select({ id: ReviewSessionStatistics_Table.reviewSessionId })
                        .from(ReviewSessionStatistics_Table)
                        .where(inArray(ReviewSessionStatistics_Table.reviewSessionId, reviewIds)),
                );
            }
            if (profileIds.length)
                await assertMissing(
                    'fixture review profiles',
                    tx
                        .select({ id: ReviewProfiles_Table.id })
                        .from(ReviewProfiles_Table)
                        .where(inArray(ReviewProfiles_Table.id, profileIds)),
                );
            if (ruleIds.length)
                await assertMissing(
                    'fixture threshold rules',
                    tx
                        .select({ id: ThresholdRules_Table.id })
                        .from(ThresholdRules_Table)
                        .where(
                            inArray(
                                ThresholdRules_Table.id,
                                ruleIds.map((r) => r.id),
                            ),
                        ),
                );
            if (userIds.length) {
                await assertMissing(
                    'fixture threshold policies',
                    tx
                        .select({ id: ThresholdPolicies_Table.userId })
                        .from(ThresholdPolicies_Table)
                        .where(inArray(ThresholdPolicies_Table.userId, userIds)),
                );
                await assertMissing(
                    'fixture users',
                    tx.select({ id: Users_Table.id }).from(Users_Table).where(inArray(Users_Table.id, userIds)),
                );
            }
            if (privateSetIds.length) {
                await assertMissing(
                    'fixture private set memberships',
                    tx
                        .select({ id: PrivateSignalSetMembers_Table.setId })
                        .from(PrivateSignalSetMembers_Table)
                        .where(inArray(PrivateSignalSetMembers_Table.setId, privateSetIds)),
                );
                await assertMissing(
                    'fixture private sets',
                    tx
                        .select({ id: PrivateSignalSets_Table.id })
                        .from(PrivateSignalSets_Table)
                        .where(inArray(PrivateSignalSets_Table.id, privateSetIds)),
                );
            }
            if (signalIds.length) {
                await assertMissing(
                    'fixture signals in public catalog',
                    tx.select({ id: Signals_Table.id }).from(Signals_Table).where(inArray(Signals_Table.id, signalIds)),
                );
                await assertMissing(
                    'fixture signal statistics',
                    tx
                        .select({ id: SignalStatistics_Table.signalId })
                        .from(SignalStatistics_Table)
                        .where(inArray(SignalStatistics_Table.signalId, signalIds)),
                );
            }
            if (publicSetIds.length) {
                await assertMissing(
                    'fixture public set memberships',
                    tx
                        .select({ id: SignalSetMembers_Table.setId })
                        .from(SignalSetMembers_Table)
                        .where(inArray(SignalSetMembers_Table.setId, publicSetIds)),
                );
                await assertMissing(
                    'fixture public catalog sets',
                    tx
                        .select({ id: SignalSets_Table.id })
                        .from(SignalSets_Table)
                        .where(inArray(SignalSets_Table.id, publicSetIds)),
                );
                await assertMissing(
                    'fixture public set statistics',
                    tx
                        .select({ id: SignalSetStatistics_Table.setId })
                        .from(SignalSetStatistics_Table)
                        .where(inArray(SignalSetStatistics_Table.setId, publicSetIds)),
                );
            }
            if (fixtures.subscriptions.length)
                await assertMissing(
                    'fixture subscriptions',
                    tx
                        .select({ id: Subscriptions_Table.id })
                        .from(Subscriptions_Table)
                        .where(inArray(Subscriptions_Table.id, fixtures.subscriptions)),
                );
        });
    } finally {
        await closeDatabaseConnection();
    }
});

test('repeatable-read count and page see one eligibility snapshot despite concurrent bucket update', async () => {
    const signalId = ids[0]!;
    const rule = bucket('finding', 'not-found', 'count', 'gte', 1);
    const original = await db
        .select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, signalId),
                eq(SignalStatistics_Table.parameter, 'finding'),
                eq(SignalStatistics_Table.value, 'not-found'),
            ),
        );
    assert.ok(original.length, 'fixture has a finding count');
    try {
        await db.transaction(
            async (tx) => {
                const predicate = and(eq(Signals_Table.id, signalId), ...buildThresholdPredicates([rule]));
                const before = await tx.select({ id: Signals_Table.id }).from(Signals_Table).where(predicate);
                assert.equal(before.length, 1);
                // A separate connection commits after the selection transaction acquired
                // its repeatable-read snapshot but before its subsequent page query.
                await db
                    .update(SignalStatistics_Table)
                    .set({ count: 0 })
                    .where(
                        and(
                            eq(SignalStatistics_Table.signalId, signalId),
                            eq(SignalStatistics_Table.parameter, 'finding'),
                            eq(SignalStatistics_Table.value, 'not-found'),
                        ),
                    );
                const page = await tx.select({ id: Signals_Table.id }).from(Signals_Table).where(predicate);
                assert.deepEqual(page, before, 'COUNT and page must share one MVCC snapshot');
            },
            { isolationLevel: 'repeatable read' },
        );
    } finally {
        await db
            .update(SignalStatistics_Table)
            .set({ count: original[0]!.count })
            .where(
                and(
                    eq(SignalStatistics_Table.signalId, signalId),
                    eq(SignalStatistics_Table.parameter, 'finding'),
                    eq(SignalStatistics_Table.value, 'not-found'),
                ),
            );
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
    assert.equal(await matches(id, [score('weight', 'eq', -1)]), true);
    assert.equal(await matches(id, [score('performanceScore', 'lte', -0.5)]), true);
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
    // Private-set membership and owner authorization remain intact before
    // intersecting the saved signal rules. The set itself is never modified.
    const [privateSet] = await db
        .insert(PrivateSignalSets_Table)
        .values({ userId: owner, name: 'Owner threshold private fixture' })
        .returning({ id: PrivateSignalSets_Table.id });
    assert.ok(privateSet);
    fixtures.privateSets.push(privateSet.id);
    await db.insert(PrivateSignalSetMembers_Table).values([
        { setId: privateSet.id, signalId: ids[0]! },
        { setId: privateSet.id, signalId: ids[1]! },
    ]);
    const privateDelivery = trackDelivery(
        await deliverPremiumSignals({ idempotencyKey: randomUUID(), setId: privateSet.id, size: 10 }, owner),
    );
    assert.equal(privateDelivery.pagination.totalMatches, 1);
    assert.equal(privateDelivery.signals[0]?.id, ids[1]);
    await assert.rejects(
        deliverPremiumSignals({ idempotencyKey: randomUUID(), setId: privateSet.id }, another),
        (e: unknown) => e instanceof McpHttpError && e.code === 'SIGNAL_SET_NOT_FOUND',
    );

    // An authorized Review Profile remains the source of stack defaults.
    // Explicit matching arrays XOR-toggle them off; threshold rules still apply.
    const profile = await saveReviewProfile(
        {
            name: 'Threshold selection profile',
            config: { setId, projectContext: { languages: ['typescript'] } },
        },
        owner,
    );
    fixtures.reviewProfiles.push(profile.profile.id);
    const inherited = trackDelivery(
        await deliverPremiumSignals(
            { idempotencyKey: randomUUID(), reviewProfileId: profile.profile.id, size: 10 },
            owner,
        ),
    );
    assert.equal(inherited.pagination.totalMatches, 1);
    assert.equal(inherited.signals[0]?.id, ids[1]);
    const xor = trackDelivery(
        await deliverPremiumSignals(
            {
                idempotencyKey: randomUUID(),
                reviewProfileId: profile.profile.id,
                projectContext: { languages: ['typescript'] },
                size: 10,
            },
            owner,
        ),
    );
    assert.equal(xor.pagination.totalMatches, 2);
    assert.equal(xor.signals.length, 2);
    assert.equal(xor.thresholds?.revision, 1);
    assert.ok(xor.effectiveFilters);

    const firstRequest = input();
    const first = trackDelivery(await deliverPremiumSignals(firstRequest, owner));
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
    assert.deepEqual(freeSearch.thresholds, { applied: false, revision: 0, rules: [] });
    // New accounts begin on The High Ground regardless of old subscription state.

    const freeDelivery = trackDelivery(await deliverFreeSignals(input(10), owner));
    assert.equal(freeDelivery.pagination.totalMatches, 3);
    assert.equal(freeDelivery.signals.length, 3);
    const review = trackDelivery(await deliverReviewSignals(input(10), owner, true, 'new'));
    assert.equal(review.thresholds?.revision, 1);
    assert.equal(review.pagination.totalMatches, 2);
    assert.equal(review.signals.length, 2);
    for (const mode of ['random', 'balanced', 'unexplored', 'regression'] as const) {
        const batch = trackDelivery(await deliverSampledSignals(input(10), owner, 'new', { mode, seed: randomUUID() }));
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
    const fresh = trackDelivery(await deliverPremiumSignals(input(10), owner));
    assert.equal(fresh.pagination.totalMatches, 1);
    assert.equal(fresh.signals[0]?.id, ids[0]);
    assert.equal(fresh.thresholds?.revision, 2);

    await db.update(Subscriptions_Table).set({ status: 'canceled' }).where(eq(Subscriptions_Table.userId, owner));
    await assert.rejects(
        deliverPremiumSignals(input(), owner),
        (e: unknown) => e instanceof McpHttpError && e.code === 'PREMIUM_REQUIRED',
    );
    // Subscription cancellation is not a contribution downgrade. Only an
    // active contribution restriction removes High Ground capabilities.
    const afterSubscriptionCancellation = await listReviewProfileSignals({ setId }, owner);
    assert.equal(afterSubscriptionCancellation.totalCount, 1);
    assert.equal(afterSubscriptionCancellation.thresholds?.revision, 2);
    assert.equal(afterSubscriptionCancellation.thresholds?.applied, true);
});

test('Consensus predicates compare only evidence-backed scores; NULL never matches any operator', async () => {
    const [first, second, third] = ids;
    assert.ok(first && second && third);
    await db.update(Signals_Table).set({ concordance: 75 }).where(eq(Signals_Table.id, first));
    await db.update(Signals_Table).set({ concordance: 0 }).where(eq(Signals_Table.id, second));
    // Third signal retains NULL (not enough agent/owner pairs).
    for (const operator of ['eq', 'neq', 'lt', 'lte', 'gt', 'gte'] as const) {
        const rule = [score('concordance', operator, 0)];
        assert.equal(await matches(third, rule), false, 'NULL consensus must not match ' + operator);
    }
    assert.equal(await matches(first, [score('concordance', 'gte', 75)]), true);
    assert.equal(await matches(first, [score('concordance', 'gt', 75)]), false);
    assert.equal(await matches(first, [score('concordance', 'lte', 100)]), true);
    assert.equal(await matches(second, [score('concordance', 'eq', 0)]), true);
    assert.equal(await matches(second, [score('concordance', 'neq', 0)]), false);
    assert.equal(await matches(second, [score('concordance', 'lt', 1)]), true);
    assert.equal(await matches(first, [score('concordance', 'gte', 70), score('concordance', 'lt', 80)]), true);
    assert.equal(await matches(first, [score('concordance', 'gte', 80)]), false);
});
