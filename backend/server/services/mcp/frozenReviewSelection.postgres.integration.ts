import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { and, eq, inArray } from 'drizzle-orm';
import { McpSignal_Schema } from '@iron-bro/contracts/mcp';
import {
    ReviewAgentAssignments_Table,
    ContributionRestrictions_Table,
    ReviewChecks_Table,
    ReviewProfiles_Table,
    ReviewProfileSets_Table,
    ReviewSessionSignals_Table,
    ReviewSessions_Table,
    SignalDeliveries_Table,
    SignalSetMembers_Table,
    SignalSets_Table,
    SignalStatistics_Table,
    Signals_Table,
    SignalRevisions_Table,
    Subscriptions_Table,
    ThresholdPolicies_Table,
    ThresholdRules_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { getContributionEntitlementInTransaction } from '../contribution/contribution.service.js';
import { McpHttpError } from './mcp.errors.js';
import {
    createFrozenReviewSelection,
    issueFrozenReviewBatch,
    listFrozenReviewSelection,
} from './frozenReviewSelection.service.js';
import { getPendingAssignmentChecks, getReviewAssignmentProgress } from './reviewAssignments.service.js';
import { getPendingReviewSignals, nextReviewBatch } from './reviewProtocol.service.js';
import { getPublishedSignalRevision } from '../signals/getSignalRevision.service.js';
import { saveReviewProfile, getReviewProfiles } from './reviewProfile.service.js';
import { completeReviewSession } from './reviewSession.service.js';
import { saveReport as persistReport } from './mcp.service.js';

/** Legacy behavior assertions intentionally complete the server's two-intent
 * protocol; the dedicated lifecycle tests assert the initial warning explicitly. */
async function saveReport(input: Parameters<typeof persistReport>[0], userId: string) {
    const first = { ...input, idempotencyKey: input.idempotencyKey ?? randomUUID() };
    try {
        return await persistReport(first, userId);
    } catch (error) {
        if (!(error instanceof McpHttpError) || error.code !== 'WITHHELD_WARNING') throw error;
        const accepted = await persistReport({ ...first, idempotencyKey: randomUUID() }, userId);
        // These are pre-F compatibility assertions, not contribution-policy
        // acceptance tests. Don't let one withheld fixture block later unrelated
        // distributed-review tests that reuse the same simulated account.
        await db.delete(ContributionRestrictions_Table).where(eq(ContributionRestrictions_Table.userId, userId));
        return accepted;
    }
}

if (!process.env.DATABASE_URL) throw new Error('Frozen selection integration requires a disposable DATABASE_URL');

const ids = { users: [] as string[], signals: [] as string[] };
let owner: string;
let another: string;
let outsider: string;
let publicSet: string;
let emptySet: string;
let fixtureSlug: string;

/** Fixture transition only; production reviews are never silently cancelled. */
const retireFixture = async (userId: string) => {
    await db
        .update(ReviewSessions_Table)
        .set({ status: 'cancelled' })
        .where(and(eq(ReviewSessions_Table.userId, userId), eq(ReviewSessions_Table.status, 'open')));
};
const newSelection = async (userId: string, options: Record<string, unknown> = {}) => {
    await retireFixture(userId);
    return createFrozenReviewSelection(
        { idempotencyKey: randomUUID(), setId: publicSet, ...options } as Parameters<
            typeof createFrozenReviewSelection
        >[0],
        userId,
        true,
    );
};
const withheldCheck = (signalId: string) => ({
    signalId,
    checkStatus: 'withheld' as const,
    finding: 'withheld' as const,
    userVerdict: 'withheld' as const,
    fixStatus: 'withheld' as const,
    signalFeedback: 'withheld' as const,
});
const withheldContext = {
    languages: 'withheld',
    frameworks: 'withheld',
    runtimes: 'withheld',
    ecosystems: 'withheld',
    tools: 'withheld',
    agentEnvironments: 'withheld',
} as const;
const reportBatch = (
    receipt: Awaited<ReturnType<typeof issueFrozenReviewBatch>>,
    userId: string,
    signalIds = receipt.signalIds,
) =>
    saveReport(
        {
            requestId: receipt.requestId,
            checks: signalIds.map(withheldCheck),
            projectContext: withheldContext,
        },
        userId,
    );
const isCode = (code: string) => (error: unknown) => error instanceof McpHttpError && error.code === code;

before(async () => {
    fixtureSlug = randomUUID().replaceAll('-', '');
    const users = await db
        .insert(Users_Table)
        .values(
            [0, 1, 2].map(() => ({
                authIssuer: 'frozen-selection-test',
                authSubject: randomUUID(),
            })),
        )
        .returning({ id: Users_Table.id });
    [owner, another, outsider] = users.map((row) => row.id);
    ids.users = users.map((row) => row.id);
    await db.insert(Subscriptions_Table).values(
        [owner, another].map((userId) => ({
            userId,
            provider: 'integration',
            providerSubscriptionId: randomUUID(),
            status: 'active' as const,
            currentPeriodEnd: new Date(Date.now() + 86_400_000),
        })),
    );
    const sets = await db
        .insert(SignalSets_Table)
        .values([
            { slug: 'frozen-test-' + fixtureSlug, name: 'Frozen selection testing' },
            { slug: 'empty-frozen-test-' + fixtureSlug, name: 'Empty frozen selection testing' },
        ])
        .returning({ id: SignalSets_Table.id });
    publicSet = sets[0]!.id;
    emptySet = sets[1]!.id;
    const signals = await db
        .insert(Signals_Table)
        .values(
            Array.from({ length: 64 }, (_, index) => ({
                slug: 'frozen-review-' + fixtureSlug + '-' + index,
                name: 'Frozen review signal ' + index,
                summary: 'A representative engineering check with a stable catalog identity',
                source: 'human' as const,
                // Use a different category from reviewSessions.postgres.integration.ts:
                // Node's test runner executes files concurrently against the same CI DB.
                category: 'EFC' as const,
                areas: [index % 2 === 0 ? ('backend' as const) : ('frontend' as const)],
                languages: ['typescript'],
                problem: 'A contextual code risk which must be investigated rather than assumed present',
                consequences: 'Potential maintainability and security implications if the pattern occurs',
                detection: 'Inspect the corresponding code and test behavioral evidence before reporting',
                recommendations: 'Apply the smallest safe fix if the owner confirms a relevant finding',
                exceptions: 'Context, constraints and deliberate trade-offs may justify this pattern',
            })),
        )
        .returning({ id: Signals_Table.id });
    ids.signals = signals.map((signal) => signal.id);
    await db.insert(SignalSetMembers_Table).values(ids.signals.map((signalId) => ({ setId: publicSet, signalId })));
});

after(async () => {
    try {
        if (!ids.users.length) return;
        // Session CASCADE cleans deliveries, checks, idempotency and report intents.
        await db.delete(ReviewSessions_Table).where(inArray(ReviewSessions_Table.userId, ids.users));
        await db.delete(ReviewProfiles_Table).where(inArray(ReviewProfiles_Table.userId, ids.users));
        await db.delete(SignalSets_Table).where(inArray(SignalSets_Table.ownerUserId, ids.users));
        await db.delete(ThresholdPolicies_Table).where(inArray(ThresholdPolicies_Table.userId, ids.users));
        await db.delete(SignalSetMembers_Table).where(eq(SignalSetMembers_Table.setId, publicSet));
        await db.delete(SignalSets_Table).where(inArray(SignalSets_Table.id, [publicSet, emptySet]));
        await db.delete(Signals_Table).where(inArray(Signals_Table.id, ids.signals));
        await db.delete(Subscriptions_Table).where(inArray(Subscriptions_Table.userId, ids.users));
        await db.delete(Users_Table).where(inArray(Users_Table.id, ids.users));
    } finally {
        await closeDatabaseConnection();
    }
});

test('a profile cannot link a private Signal Set owned by a different account at the FK boundary', async () => {
    const [profile] = await db
        .insert(ReviewProfiles_Table)
        .values({
            userId: another,
            name: 'Foreign set FK ' + fixtureSlug,
        })
        .returning({ id: ReviewProfiles_Table.id });
    const [foreignSet] = await db
        .insert(SignalSets_Table)
        .values({
            slug: 'private-fixture-' + randomUUID(),
            visibility: 'private',
            type: 'community',
            ownerUserId: owner,
            name: 'Foreign link test ' + fixtureSlug,
        })
        .returning({ id: SignalSets_Table.id });
    assert.ok(profile && foreignSet);
    await assert.rejects(
        db.insert(ReviewProfileSets_Table).values({
            reviewProfileId: profile.id,
            userId: another,
            setId: foreignSet.id,
        }),
        (error: unknown) => (error as { cause?: { code?: string } }).cause?.code === '23514',
    );
});

test('deleting an account with linked private sets cascades its profiles and junction rows', async () => {
    const [account] = await db
        .insert(Users_Table)
        .values({
            authIssuer: 'review-profile-cascade-test',
            authSubject: randomUUID(),
        })
        .returning({ id: Users_Table.id });
    assert.ok(account);
    const [profile] = await db
        .insert(ReviewProfiles_Table)
        .values({
            userId: account.id,
            name: 'Cascade test ' + fixtureSlug,
        })
        .returning({ id: ReviewProfiles_Table.id });
    const [ownedSet] = await db
        .insert(SignalSets_Table)
        .values({
            slug: 'private-fixture-' + randomUUID(),
            visibility: 'private',
            type: 'community',
            ownerUserId: account.id,
            name: 'Cascade set ' + fixtureSlug,
        })
        .returning({ id: SignalSets_Table.id });
    assert.ok(profile && ownedSet);
    await db.insert(ReviewProfileSets_Table).values({
        userId: account.id,
        reviewProfileId: profile.id,
        setId: ownedSet.id,
    });
    await db.delete(Users_Table).where(eq(Users_Table.id, account.id));
    const links = await db
        .select()
        .from(ReviewProfileSets_Table)
        .where(eq(ReviewProfileSets_Table.reviewProfileId, profile.id));
    assert.equal(links.length, 0);
    assert.equal(
        (await db.select().from(ReviewProfiles_Table).where(eq(ReviewProfiles_Table.id, profile.id))).length,
        0,
    );
    assert.equal((await db.select().from(SignalSets_Table).where(eq(SignalSets_Table.id, ownedSet.id))).length, 0);
});

test('Review Profile API round-trips plural defaults and relational Signal Sets', async () => {
    const [ownedSet] = await db
        .insert(SignalSets_Table)
        .values({
            slug: 'private-fixture-' + randomUUID(),
            visibility: 'private',
            type: 'community',
            ownerUserId: owner,
            name: 'Round-trip set ' + fixtureSlug,
        })
        .returning({ id: SignalSets_Table.id });
    assert.ok(ownedSet);
    await db.insert(SignalSetMembers_Table).values({
        setId: ownedSet.id,
        signalId: ids.signals[1]!,
    });
    const initial = await saveReviewProfile(
        {
            name: 'Multi-filter profile ' + fixtureSlug,
            config: {
                categories: ['SEC', 'EFC'],
                areas: ['frontend', 'backend'],
                setIds: [publicSet, ownedSet.id],
                projectContext: { languages: ['typescript'] },
                defaultBatchSize: 20,
            },
        },
        owner,
    );
    assert.equal(initial.profile.revision, 1);
    const [loaded] = (await getReviewProfiles({ profileId: initial.profile.id }, owner)).profiles;
    assert.deepEqual(loaded?.config?.categories, ['SEC', 'EFC']);
    assert.deepEqual(loaded?.config?.areas, ['frontend', 'backend']);
    assert.deepEqual(loaded?.config?.setIds, [publicSet, ownedSet.id].sort());
    const review = await newSelection(owner, {
        setId: undefined,
        reviewProfileId: initial.profile.id,
    });
    assert.equal(review.selectionCount, 64);
    const [persisted] = await db
        .select({ snapshot: ReviewSessions_Table.selectionSnapshot })
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, review.reviewSessionId));
    const filters = persisted?.snapshot?.filters as { categories?: string[]; areas?: string[]; setIds?: string[] };
    assert.deepEqual(filters.categories, ['EFC', 'SEC']);
    assert.deepEqual(filters.areas, ['backend', 'frontend']);
    assert.deepEqual(filters.setIds, [publicSet, ownedSet.id].sort());

    const updated = await saveReviewProfile(
        {
            profileId: initial.profile.id,
            expectedRevision: initial.profile.revision,
            name: initial.profile.name,
            description: null,
            config: { categories: ['EFC'], areas: ['backend'], setIds: [ownedSet.id] },
        },
        owner,
    );
    assert.equal(updated.profile.revision, 2);
    assert.deepEqual((await getReviewProfiles({ profileId: initial.profile.id }, owner)).profiles[0]?.config?.setIds, [
        ownedSet.id,
    ]);
    const before = await db
        .select({ snapshot: ReviewSessions_Table.selectionSnapshot })
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, review.reviewSessionId));
    assert.deepEqual(
        before[0]?.snapshot,
        persisted?.snapshot,
        'Profile edits must never rewrite a frozen review selection',
    );
});

test('mixed public/private set IDs form a deduplicated union under plural category and area filters', async () => {
    const [privateSet] = await db
        .insert(SignalSets_Table)
        .values({
            slug: 'private-fixture-' + randomUUID(),
            visibility: 'private',
            type: 'community',
            ownerUserId: owner,
            name: 'Union private ' + fixtureSlug,
        })
        .returning({ id: SignalSets_Table.id });
    assert.ok(privateSet);
    await db.insert(SignalSetMembers_Table).values({ setId: privateSet.id, signalId: ids.signals[0]! });

    const fromPrivate = await newSelection(owner, {
        setId: undefined,
        setIds: [emptySet, privateSet.id],
        categories: ['EFC', 'SEC'],
        areas: ['backend', 'api'],
    });
    assert.equal(fromPrivate.selectionCount, 1);
    assert.deepEqual(
        (await listFrozenReviewSelection(fromPrivate.reviewSessionId, owner)).map((row) => row.signalId),
        [ids.signals[0]],
    );

    const union = await newSelection(owner, {
        setId: undefined,
        setIds: [publicSet, privateSet.id],
        categories: ['SEC', 'EFC'],
        areas: ['api', 'backend'],
    });
    assert.equal(union.selectionCount, 32);
    const idsFromUnion = (await listFrozenReviewSelection(union.reviewSessionId, owner)).map((row) => row.signalId);
    assert.equal(new Set(idsFromUnion).size, idsFromUnion.length);

    await assert.rejects(
        newSelection(another, {
            setId: undefined,
            setIds: [privateSet.id],
        }),
        isCode('SIGNAL_SET_NOT_FOUND'),
    );
});

test('explicit signalIds freeze caller order, deduplicate, and permit a singleton without a set', async () => {
    const [a, b, c] = ids.signals;
    const result = await newSelection(owner, {
        setId: undefined,
        signalIds: [c, a, c, b],
        batchSize: 10,
    });
    assert.equal(result.selectionCount, 3);
    const frozen = await listFrozenReviewSelection(result.reviewSessionId, owner);
    assert.deepEqual(
        frozen.map((row) => row.signalId),
        [c, a, b],
    );
    assert.deepEqual(
        frozen.map((row) => row.position),
        [0, 1, 2],
    );
    const receipt = await issueFrozenReviewBatch(result.reviewSessionId, owner, randomUUID());
    assert.deepEqual(receipt.signalIds, [c, a, b]);
    await reportBatch(receipt, owner);

    const singleton = await newSelection(owner, { setId: undefined, signalIds: [a], batchSize: 10 });
    assert.equal(singleton.selectionCount, 1);
    const only = await issueFrozenReviewBatch(singleton.reviewSessionId, owner, randomUUID());
    assert.deepEqual(only.signalIds, [a]);
    assert.equal(only.hasMore, false);
    await reportBatch(only, owner);
});

test('explicit 11 and 51 signal lists retain order across real report-gated batches', async () => {
    for (const [size, batchSize, expected] of [
        [11, 10, [10, 1]],
        [51, 20, [20, 20, 11]],
    ] as const) {
        const selected = [...ids.signals.slice(0, size)].reverse();
        const result = await newSelection(owner, { setId: undefined, signalIds: selected, batchSize });
        const issued: string[] = [];
        for (const length of expected) {
            const receipt = await issueFrozenReviewBatch(result.reviewSessionId, owner, randomUUID());
            assert.equal(receipt.signalIds.length, length);
            issued.push(...receipt.signalIds);
            await reportBatch(receipt, owner);
        }
        assert.deepEqual(issued, selected);
        await assert.rejects(
            issueFrozenReviewBatch(result.reviewSessionId, owner, randomUUID()),
            isCode('REVIEW_COMPLETED'),
        );
    }
});

test('explicit selection rejects any missing or filter-mismatched member without side effects', async () => {
    for (const input of [
        { signalIds: [ids.signals[0], randomUUID()] },
        { signalIds: [ids.signals[0], ids.signals[1]], area: 'frontend' },
        { signalIds: [ids.signals[0]], setId: emptySet },
    ]) {
        const key = randomUUID();
        await assert.rejects(
            newSelection(owner, { setId: undefined, ...input, idempotencyKey: key }),
            isCode('SIGNALS_NOT_ELIGIBLE'),
        );
        const sessions = await db
            .select({ id: ReviewSessions_Table.id })
            .from(ReviewSessions_Table)
            .where(and(eq(ReviewSessions_Table.userId, owner), eq(ReviewSessions_Table.creationKey, key)));
        assert.equal(sessions.length, 0);
        const deliveries = await db
            .select({ id: SignalDeliveries_Table.id })
            .from(SignalDeliveries_Table)
            .where(eq(SignalDeliveries_Table.idempotencyKey, key));
        assert.equal(deliveries.length, 0);
    }
});

test('explicit list disallows sampling and silent selectionLimit truncation', async () => {
    const pairs = [
        [{ signalIds: [ids.signals[0]], sampling: { mode: 'random' } }, 'INVALID_FILTERS'],
        [{ signalIds: [ids.signals[0], ids.signals[1]], selectionLimit: 1 }, 'INVALID_SELECTION_LIMIT'],
        [{ signalIds: [] }, 'INVALID_FILTERS'],
        [{ signalIds: Array.from({ length: 101 }, () => ids.signals[0]) }, 'INVALID_FILTERS'],
        [{ signalIds: [randomUUID(), 'invalid'] }, 'INVALID_FILTERS'],
    ] as const;
    for (const [options, code] of pairs)
        await assert.rejects(newSelection(owner, { setId: undefined, ...options }), isCode(code));
});

test('explicit idempotency uses canonical first-occurrence order and supports singleton replay', async () => {
    await retireFixture(owner);
    const [a, b] = ids.signals;
    const key = randomUUID();
    const first = await createFrozenReviewSelection({ signalIds: [a, b, a], idempotencyKey: key }, owner, true);
    const replay = await createFrozenReviewSelection({ signalIds: [a, b], idempotencyKey: key }, owner, true);
    assert.equal(replay.reviewSessionId, first.reviewSessionId);
    await assert.rejects(
        createFrozenReviewSelection({ signalIds: [b, a], idempotencyKey: key }, owner, true),
        isCode('IDEMPOTENCY_KEY_REUSED'),
    );
    await assert.rejects(
        createFrozenReviewSelection({ signalIds: [a, b], area: 'backend', idempotencyKey: key }, owner, true),
        isCode('IDEMPOTENCY_KEY_REUSED'),
    );
    const snapshot = await listFrozenReviewSelection(first.reviewSessionId, owner);
    assert.deepEqual(
        snapshot.map((item) => item.signalId),
        [a, b],
    );
    const singletonKey = randomUUID();
    await retireFixture(owner);
    const singleton = await createFrozenReviewSelection({ signalIds: [a], idempotencyKey: singletonKey }, owner, true);
    const replaySingleton = await createFrozenReviewSelection(
        { signalIds: [a], idempotencyKey: singletonKey },
        owner,
        true,
    );
    assert.equal(replaySingleton.reviewSessionId, singleton.reviewSessionId);
});

test('distributed explicit selection partitions exactly the caller ordered unique population', async () => {
    const selected = [...ids.signals.slice(0, 12)].reverse();
    const result = await newSelection(owner, { setId: undefined, signalIds: selected, parallelAgents: 3 });
    assert.equal(result.selectionCount, 12);
    assert.equal(result.assignments?.length, 3);
    const deliveriesBefore = await db
        .select({ id: SignalDeliveries_Table.id })
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, result.reviewSessionId));
    assert.equal(deliveriesBefore.length, 0, 'distributed creation issues zero checks');
    const assigned: string[] = [];
    for (const assignment of result.assignments ?? []) {
        const batch = await issueFrozenReviewBatch(
            result.reviewSessionId,
            owner,
            randomUUID(),
            assignment.agentAssignmentId,
        );
        assigned.push(...batch.signalIds);
    }
    assert.deepEqual(assigned, selected);
});

test('empty selection fails closed without creating an open session or delivery', async () => {
    const key = randomUUID();
    await assert.rejects(newSelection(owner, { idempotencyKey: key, setId: emptySet }), isCode('NO_SIGNALS'));
    const sessions = await db
        .select({ id: ReviewSessions_Table.id })
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.userId, owner), eq(ReviewSessions_Table.creationKey, key)));
    assert.equal(sessions.length, 0);
});

test('batchSize enum rejects invalid numeric values, fractional values, strings and null; default is 10', async () => {
    for (const invalid of [1, 9, 11, 25, 51, -1, 10.5, '10', '50', null]) {
        await assert.rejects(newSelection(owner, { batchSize: invalid }), isCode('INVALID_BATCH_SIZE'));
    }
    const standard = await newSelection(owner);
    assert.equal(standard.batchSize, 10);
    assert.equal(standard.selectionCount, 64);
    const persisted = await db
        .select()
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, standard.reviewSessionId));
    assert.equal(persisted[0]?.batchSize, 10);
    assert.equal(persisted[0]?.nextPosition, 0);
    assert.equal(persisted[0]?.selectionCount, 64);
    const deliveries = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, standard.reviewSessionId));
    assert.equal(deliveries.length, 0, 'selection does not issue or obligate any signal');
    assert.equal((await listFrozenReviewSelection(standard.reviewSessionId, owner)).length, 64);
});

test('selectionLimit caps total population independently of batchSize; 1/10/11 are supported', async () => {
    for (const selectionLimit of [1, 10, 11]) {
        const created = await newSelection(owner, { selectionLimit, batchSize: 10 });
        assert.equal(created.selectionCount, selectionLimit);
        const first = await issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID());
        assert.equal(first.signalIds.length, Math.min(selectionLimit, 10));
        assert.equal(first.hasMore, selectionLimit > 10);
        await assert.rejects(
            issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID()),
            isCode('REPORT_REQUIRED'),
        );
        assert.equal((await reportBatch(first, owner)).isReported, true);
        if (selectionLimit === 11) {
            const second = await issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID());
            assert.equal(second.signalIds.length, 1);
            assert.equal(second.hasMore, false);
            assert.equal((await reportBatch(second, owner)).isReported, true);
        }
        await assert.rejects(
            issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID()),
            isCode('REVIEW_COMPLETED'),
        );
    }
});

test('64 immutable candidates are delivered as 20 + 20 + 20 + 4 without reissues or synthetic statistics', async () => {
    const created = await newSelection(owner, { batchSize: 20 });
    const before = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, created.reviewSessionId));
    assert.equal(before.length, 0);
    const snapshot = await listFrozenReviewSelection(created.reviewSessionId, owner);
    assert.deepEqual(
        snapshot.map((row) => row.position),
        Array.from({ length: 64 }, (_, i) => i),
    );
    assert.equal(new Set(snapshot.map((row) => row.signalId)).size, 64);
    const batches = [];
    for (const expected of [20, 20, 20, 4]) {
        const next = await issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID());
        assert.equal(next.signalIds.length, expected);
        batches.push(next);
        assert.equal((await reportBatch(next, owner)).isReported, true);
    }
    assert.deepEqual(
        batches.map((batch) => batch.hasMore),
        [true, true, true, false],
    );
    assert.deepEqual(
        batches.flatMap((batch) => batch.signalIds),
        snapshot.map((row) => row.signalId),
    );
    assert.equal(new Set(batches.flatMap((batch) => batch.signalIds)).size, 64);
    const deliveries = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, created.reviewSessionId));
    assert.equal(deliveries.length, 4);
    const checks = await db
        .select()
        .from(ReviewChecks_Table)
        .where(
            inArray(
                ReviewChecks_Table.signalDeliveryId,
                batches.map((batch) => batch.requestId),
            ),
        );
    assert.equal(checks.length, 64);
    assert.ok(checks.every((check) => check.checkStatus === 'withheld'));
    const finalSession = await db
        .select()
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, created.reviewSessionId));
    assert.equal(finalSession[0]!.nextPosition, 64);
    await assert.rejects(
        issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID()),
        isCode('REVIEW_COMPLETED'),
    );
});

test('same-key creation and delivery retries do not duplicate snapshots or served checks', async () => {
    await retireFixture(owner);
    const key = randomUUID();
    const args = { idempotencyKey: key, setId: publicSet, batchSize: 20, selectionLimit: 40 };
    const [first, replay] = await Promise.all([
        createFrozenReviewSelection(args, owner, true),
        createFrozenReviewSelection(args, owner, true),
    ]);
    assert.equal(first.reviewSessionId, replay.reviewSessionId);
    const duplicated = await db
        .select()
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.userId, owner), eq(ReviewSessions_Table.creationKey, key)));
    assert.equal(duplicated.length, 1);
    await assert.rejects(
        createFrozenReviewSelection({ ...args, selectionLimit: 10 }, owner, true),
        isCode('IDEMPOTENCY_KEY_REUSED'),
    );
    const deliveryKey = randomUUID();
    const [issued, retried] = await Promise.all([
        issueFrozenReviewBatch(first.reviewSessionId, owner, deliveryKey),
        issueFrozenReviewBatch(first.reviewSessionId, owner, deliveryKey),
    ]);
    assert.equal(issued.requestId, retried.requestId);
    assert.deepEqual(issued.signalIds, retried.signalIds);
    const deliveries = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, first.reviewSessionId));
    assert.equal(deliveries.length, 1);
    const session = await db
        .select()
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, first.reviewSessionId));
    assert.equal(session[0]?.nextPosition, 20);
});

test('concurrent distinct-key Premium issuance blocks until canonical reports are complete', async () => {
    const created = await newSelection(owner, { selectionLimit: 64, batchSize: 20 });
    const requests = await Promise.allSettled([
        issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID()),
        issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID()),
    ]);
    const successes = requests.filter(
        (r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof issueFrozenReviewBatch>>> =>
            r.status === 'fulfilled',
    );
    const failures = requests.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
    assert.equal(successes.length, 1);
    assert.equal(failures.length, 1);
    assert.ok(isCode('REPORT_REQUIRED')(failures[0]!.reason));
    const first = successes[0]!.value;
    assert.equal(first.signalIds.length, 20);
    assert.equal((await reportBatch(first, owner, first.signalIds.slice(0, 1))).isReported, false);
    await assert.rejects(
        issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID()),
        isCode('REPORT_REQUIRED'),
    );
    assert.equal((await reportBatch(first, owner, first.signalIds.slice(1))).isReported, true);
    const second = await issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID());
    assert.equal(second.signalIds.length, 20);
    assert.equal(new Set([...first.signalIds, ...second.signalIds]).size, 40);
    assert.equal(second.nextPosition, 40);
});

test('one open owner review: concurrent creation and preexisting open review are rejected', async () => {
    await retireFixture(owner);
    const [first, second] = await Promise.allSettled([
        createFrozenReviewSelection({ setId: publicSet, idempotencyKey: randomUUID() }, owner, true),
        createFrozenReviewSelection({ setId: publicSet, idempotencyKey: randomUUID() }, owner, true),
    ]);
    const accepted = [first, second].filter((r) => r.status === 'fulfilled');
    const rejected = [first, second].filter((r): r is PromiseRejectedResult => r.status === 'rejected');
    assert.equal(accepted.length, 1);
    assert.equal(rejected.length, 1);
    assert.ok(isCode('REVIEW_ALREADY_OPEN')(rejected[0]!.reason));
    const open = await db
        .select({ id: ReviewSessions_Table.id })
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.userId, owner), eq(ReviewSessions_Table.status, 'open')));
    assert.equal(open.length, 1);
    await assert.rejects(
        db.insert(ReviewSessions_Table).values({
            userId: owner,
            createdTier: 'premium',
            selectionSnapshot: { filters: { setId: publicSet } },
        }),
        (error: unknown) => {
            let current: unknown = error;
            for (let i = 0; i < 5 && current && typeof current === 'object'; i++) {
                const fields = current as { code?: string; constraint?: string; cause?: unknown };
                if (fields.code === '23505' && fields.constraint === 'logical_reviews_one_open_frozen_uq') return true;
                current = fields.cause;
            }
            return false;
        },
    );
    await retireFixture(owner);
    const [preexisting] = await db
        .insert(ReviewSessions_Table)
        .values({ userId: owner, selectionSnapshot: { filters: { setId: publicSet } } })
        .returning({ id: ReviewSessions_Table.id });
    await assert.rejects(
        createFrozenReviewSelection({ setId: publicSet, idempotencyKey: randomUUID() }, owner, true),
        isCode('REVIEW_ALREADY_OPEN'),
    );
    await db
        .update(ReviewSessions_Table)
        .set({ status: 'cancelled' })
        .where(eq(ReviewSessions_Table.id, preexisting!.id));
});

test('50-signal batches remain valid complete projections with a bounded serialization footprint', async () => {
    const created = await newSelection(owner, { batchSize: 50, selectionLimit: 50 });
    const issued = await issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID());
    assert.equal(issued.signalIds.length, 50);
    const rows = await db.select().from(Signals_Table).where(inArray(Signals_Table.id, issued.signalIds));
    const projection = rows.map((signal) => ({
        id: signal.id,
        index: signal.index,
        code: signal.category + '-' + String(signal.index).padStart(3, '0'),
        name: signal.name,
        summary: signal.summary,
        source: signal.source,
        category: signal.category,
        areas: signal.areas,
        architectureStyles: signal.architectureStyles,
        languages: signal.languages,
        frameworks: signal.frameworks,
        runtimes: signal.runtimes,
        ecosystems: signal.ecosystems,
        tools: signal.tools,
        agentEnvironments: signal.agentEnvironments,
        problem: signal.problem,
        consequences: signal.consequences,
        detection: signal.detection,
        recommendations: signal.recommendations,
        exceptions: signal.exceptions,
        supportingPublications: [],
    }));
    const validated = McpSignal_Schema.array().length(50).parse(projection);
    const bytes = Buffer.byteLength(JSON.stringify(validated), 'utf8');
    assert.ok(bytes < 512_000, '50-signal context payload exceeded regression bound: ' + bytes);
});

test('sampling modes freeze a complete unique order and retain deterministic seeds', async () => {
    for (const mode of ['random', 'balanced', 'unexplored', 'regression'] as const) {
        const seed = 'frozen-64-mode-' + mode;
        const a = await newSelection(owner, { sampling: { mode, seed }, selectionLimit: 64 });
        const b = await newSelection(owner, { sampling: { mode, seed }, selectionLimit: 64 });
        const left = (await listFrozenReviewSelection(a.reviewSessionId, owner)).map((row) => row.signalId);
        const right = (await listFrozenReviewSelection(b.reviewSessionId, owner)).map((row) => row.signalId);
        assert.equal(left.length, 64);
        assert.equal(new Set(left).size, 64);
        assert.deepEqual(left, right, mode + ' should keep a deterministic candidate order');
    }
});

test('private sets are owner-scoped and Free batches preserve the report gate', async () => {
    const [privateSet] = await db
        .insert(SignalSets_Table)
        .values({
            slug: 'private-fixture-' + randomUUID(),
            visibility: 'private',
            type: 'community',
            ownerUserId: owner,
            name: 'Frozen private set ' + fixtureSlug,
        })
        .returning({ id: SignalSets_Table.id });
    await db.insert(SignalSetMembers_Table).values([
        { setId: privateSet!.id, signalId: ids.signals[0]! },
        { setId: privateSet!.id, signalId: ids.signals[1]! },
    ]);
    const privateCreated = await newSelection(owner, { setId: privateSet!.id });
    assert.equal(privateCreated.selectionCount, 2);
    await assert.rejects(newSelection(another, { setId: privateSet!.id }), isCode('SIGNAL_SET_NOT_FOUND'));
    await db.delete(SignalSets_Table).where(eq(SignalSets_Table.id, privateSet!.id));
    const privateBatch = await issueFrozenReviewBatch(privateCreated.reviewSessionId, owner, randomUUID());
    assert.equal(privateBatch.signalIds.length, 2, 'private set deletion must not recalculate frozen members');

    const freeCreated = await createFrozenReviewSelection(
        { idempotencyKey: randomUUID(), setId: publicSet, selectionLimit: 10 },
        outsider,
        false,
    );
    assert.equal(freeCreated.batchSize, 10);
    assert.ok(freeCreated.sharePath?.startsWith('/reviews/share/'));
    const key = randomUUID();
    const first = await issueFrozenReviewBatch(freeCreated.reviewSessionId, outsider, key);
    const retry = await issueFrozenReviewBatch(freeCreated.reviewSessionId, outsider, key);
    assert.equal(retry.requestId, first.requestId);
    await assert.rejects(
        issueFrozenReviewBatch(freeCreated.reviewSessionId, outsider, randomUUID()),
        isCode('REPORT_REQUIRED'),
    );
});

test('owner isolation and closed review state fail without mutating the cursor', async () => {
    const created = await newSelection(owner, { selectionLimit: 10 });
    await assert.rejects(listFrozenReviewSelection(created.reviewSessionId, outsider), isCode('REVIEW_NOT_FOUND'));
    await assert.rejects(
        issueFrozenReviewBatch(created.reviewSessionId, outsider, randomUUID()),
        isCode('REVIEW_NOT_FOUND'),
    );
    await db
        .update(ReviewSessions_Table)
        .set({ status: 'cancelled' })
        .where(eq(ReviewSessions_Table.id, created.reviewSessionId));
    await assert.rejects(issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID()), isCode('REVIEW_CLOSED'));
    const [row] = await db
        .select()
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, created.reviewSessionId));
    assert.equal(row?.nextPosition, 0);
});

test('Review Profile batch defaults apply to start_review unless an explicit batchSize overrides them', async () => {
    const [profile] = await db
        .insert(ReviewProfiles_Table)
        .values({
            userId: another,
            name: 'Batch default profile ' + fixtureSlug,
            defaultBatchSize: 30,
        })
        .returning({ id: ReviewProfiles_Table.id });
    assert.ok(profile);
    await db.insert(ReviewProfileSets_Table).values({ reviewProfileId: profile.id, userId: another, setId: publicSet });

    const key = randomUUID();
    const withDefault = await newSelection(another, {
        idempotencyKey: key,
        setId: undefined,
        reviewProfileId: profile.id,
    });
    assert.equal(withDefault.batchSize, 30);
    const [persisted] = await db
        .select({ batchSize: ReviewSessions_Table.batchSize })
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, withDefault.reviewSessionId));
    assert.equal(persisted?.batchSize, 30);
    const replay = await createFrozenReviewSelection(
        { idempotencyKey: key, reviewProfileId: profile.id },
        another,
        true,
    );
    assert.equal(replay.reviewSessionId, withDefault.reviewSessionId);
    assert.equal(replay.batchSize, 30);
    await assert.rejects(
        createFrozenReviewSelection({ idempotencyKey: key, reviewProfileId: profile.id, batchSize: 10 }, another, true),
        isCode('IDEMPOTENCY_KEY_REUSED'),
    );

    const overridden = await newSelection(another, {
        setId: undefined,
        reviewProfileId: profile.id,
        batchSize: 20,
    });
    assert.equal(overridden.batchSize, 20);
});

test('profile, thresholds, statistics, text and membership changes cannot recalculate a frozen review', async () => {
    const [profile] = await db
        .insert(ReviewProfiles_Table)
        .values({
            userId: another,
            name: 'Frozen profile ' + fixtureSlug,
            languages: ['typescript'],
        })
        .returning({ id: ReviewProfiles_Table.id });
    await db
        .insert(ReviewProfileSets_Table)
        .values({ reviewProfileId: profile!.id, userId: another, setId: publicSet });
    const created = await newSelection(another, {
        reviewProfileId: profile!.id,
        setId: undefined,
        batchSize: 20,
    });
    const frozenBefore = await listFrozenReviewSelection(created.reviewSessionId, another);
    const first = await issueFrozenReviewBatch(created.reviewSessionId, another, randomUUID());
    assert.equal(first.signalIds.length, 20);
    assert.equal((await reportBatch(first, another)).isReported, true);
    await db
        .update(ReviewProfiles_Table)
        .set({
            categories: ['CRS'],
            areas: ['frontend'],
            revision: 2,
        })
        .where(eq(ReviewProfiles_Table.id, profile!.id));
    await db.insert(ThresholdPolicies_Table).values({ userId: another, revision: 1 });
    await db.insert(ThresholdRules_Table).values({
        policyUserId: another,
        position: 0,
        kind: 'score',
        metric: 'weight',
        operator: 'gte',
        threshold: 999_999,
    });
    await db
        .update(Signals_Table)
        .set({
            weight: 17,
            rating: 100,
            name: 'Catalog wording changed after snapshot',
        })
        .where(eq(Signals_Table.id, ids.signals[0]!));
    await db
        .insert(SignalStatistics_Table)
        .values({
            signalId: ids.signals[0]!,
            parameter: 'finding',
            value: 'suspected',
            count: 700,
        })
        .onConflictDoUpdate({
            target: [SignalStatistics_Table.signalId, SignalStatistics_Table.parameter, SignalStatistics_Table.value],
            set: { count: 700 },
        });
    await db.delete(SignalSetMembers_Table).where(eq(SignalSetMembers_Table.setId, publicSet));
    const rest = [];
    for (const size of [20, 20, 4]) {
        const batch = await issueFrozenReviewBatch(created.reviewSessionId, another, randomUUID());
        assert.equal(batch.signalIds.length, size);
        rest.push(batch);
        assert.equal((await reportBatch(batch, another)).isReported, true);
    }
    const all = [...first.signalIds, ...rest.flatMap((batch) => batch.signalIds)];
    assert.deepEqual(
        all,
        frozenBefore.map((row) => row.signalId),
    );
    assert.deepEqual(await listFrozenReviewSelection(created.reviewSessionId, another), frozenBefore);
    const [session] = await db
        .select()
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, created.reviewSessionId));
    assert.equal(session?.selectionCount, 64);
    assert.equal(session?.nextPosition, 64);
    assert.equal(session?.batchSize, 20);
    assert.equal(session?.selectionSnapshot?.profileRevision, 1);
});

/** Previous frozen-selection regression deliberately removed this set's membership. */
const restoreDistributedSet = async () => {
    await db
        .insert(SignalSetMembers_Table)
        .values(ids.signals.map((signalId) => ({ setId: publicSet, signalId })))
        .onConflictDoNothing();
};

test('distributed review owns 64 frozen positions, with independent 20+2 and 20+1 deliveries', async () => {
    await restoreDistributedSet();
    const created = await newSelection(owner, { parallelAgents: 3, batchSize: 20 });
    assert.equal(created.selectionCount, 64);
    assert.deepEqual(
        created.assignments?.map((item) => item.endPosition - item.startPosition),
        [22, 21, 21],
    );
    assert.deepEqual(
        created.assignments?.map((item) => item.startPosition),
        [0, 22, 43],
    );
    const [first, second, third] = created.assignments!;
    const snapshots = await listFrozenReviewSelection(created.reviewSessionId, owner);
    assert.equal(snapshots.length, 64);
    const initial = await getReviewAssignmentProgress(created.reviewSessionId, owner);
    assert.equal(initial.issued, 0);
    assert.equal(initial.pending, 0);
    assert.equal(initial.notIssued, 64);
    assert.equal(initial.assignments.length, 3);
    assert.ok(initial.assignments.every((item) => item.status === 'not_started' && item.canIssueNext));
    assert.equal(
        (
            await db
                .select()
                .from(SignalDeliveries_Table)
                .where(eq(SignalDeliveries_Table.reviewSessionId, created.reviewSessionId))
        ).length,
        0,
        'creating assignments is not issuance and must not create debt',
    );
    await assert.rejects(
        issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID()),
        isCode('ASSIGNMENT_REQUIRED'),
    );
    const key = randomUUID();
    const [one, replay] = await Promise.all([
        issueFrozenReviewBatch(created.reviewSessionId, owner, key, first!.agentAssignmentId),
        issueFrozenReviewBatch(created.reviewSessionId, owner, key, first!.agentAssignmentId),
    ]);
    assert.equal(one.requestId, replay.requestId);
    assert.deepEqual(one.signalIds, replay.signalIds);
    assert.equal(one.signalIds.length, 20);
    assert.equal(one.agentAssignmentId, first!.agentAssignmentId);
    const outstanding = await getPendingAssignmentChecks(created.reviewSessionId, owner, first!.agentAssignmentId);
    assert.equal(outstanding.length, 1);
    assert.equal(outstanding[0]?.requestId, one.requestId);
    assert.equal(outstanding[0]?.signals.length, 20);
    assert.deepEqual(
        await getPendingAssignmentChecks(created.reviewSessionId, owner, first!.agentAssignmentId),
        outstanding,
        'recovery/read must never create a new delivery',
    );
    await assert.rejects(
        issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID(), first!.agentAssignmentId),
        isCode('REPORT_REQUIRED'),
    );

    // A different assignment can progress while first still has unreported work.
    const two = await issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID(), second!.agentAssignmentId);
    assert.equal(two.signalIds.length, 20);
    assert.equal(two.agentAssignmentId, second!.agentAssignmentId);
    assert.equal(new Set([...one.signalIds, ...two.signalIds]).size, 40);
    await assert.rejects(
        getPendingAssignmentChecks(created.reviewSessionId, another, first!.agentAssignmentId),
        isCode('REVIEW_NOT_FOUND'),
    );
    await assert.rejects(
        issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID(), randomUUID()),
        isCode('ASSIGNMENT_NOT_FOUND'),
    );
    await assert.rejects(
        issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID(), 'not-a-uuid'),
        isCode('INVALID_ASSIGNMENT_ID'),
    );
    const replayWithUppercaseHandle = await issueFrozenReviewBatch(
        created.reviewSessionId,
        owner,
        key,
        first!.agentAssignmentId.toUpperCase(),
    );
    assert.equal(replayWithUppercaseHandle.requestId, one.requestId);

    await assert.rejects(
        issueFrozenReviewBatch(created.reviewSessionId, owner, key, second!.agentAssignmentId),
        isCode('IDEMPOTENCY_KEY_REUSED'),
    );
    assert.equal((await reportBatch(one, owner)).isReported, true);
    const oneLast = await issueFrozenReviewBatch(
        created.reviewSessionId,
        owner,
        randomUUID(),
        first!.agentAssignmentId,
    );
    assert.equal(oneLast.signalIds.length, 2);
    assert.equal(oneLast.hasMore, false);
    assert.equal((await reportBatch(oneLast, owner)).isReported, true);
    assert.equal((await reportBatch(two, owner)).isReported, true);
    const twoLast = await issueFrozenReviewBatch(
        created.reviewSessionId,
        owner,
        randomUUID(),
        second!.agentAssignmentId,
    );
    assert.equal(twoLast.signalIds.length, 1);
    assert.equal((await reportBatch(twoLast, owner)).isReported, true);
    const thirdFirst = await issueFrozenReviewBatch(
        created.reviewSessionId,
        owner,
        randomUUID(),
        third!.agentAssignmentId,
    );
    assert.equal(thirdFirst.signalIds.length, 20);
    assert.equal((await reportBatch(thirdFirst, owner)).isReported, true);
    const thirdLast = await issueFrozenReviewBatch(
        created.reviewSessionId,
        owner,
        randomUUID(),
        third!.agentAssignmentId,
    );
    assert.equal(thirdLast.signalIds.length, 1);
    assert.equal((await reportBatch(thirdLast, owner)).isReported, true);

    const all = [
        ...one.signalIds,
        ...oneLast.signalIds,
        ...two.signalIds,
        ...twoLast.signalIds,
        ...thirdFirst.signalIds,
        ...thirdLast.signalIds,
    ];
    assert.equal(all.length, 64);
    assert.equal(new Set(all).size, 64);
    assert.deepEqual(
        all.slice(0, 22),
        snapshots.slice(0, 22).map((row) => row.signalId),
    );
    const final = await getReviewAssignmentProgress(created.reviewSessionId, owner);
    assert.equal(final.issued, 64);
    assert.equal(final.reported, 64);
    assert.equal(final.notIssued, 0);
    assert.equal(final.pending, 0);
    assert.ok(final.assignments.every((item) => item.status === 'completed'));
    const rows = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.reviewSessionId, created.reviewSessionId));
    assert.equal(rows.length, 6, 'same-key replay must not create a second delivery');
    assert.equal(
        (await completeReviewSession({ reviewSessionId: created.reviewSessionId }, owner)).review.status,
        'completed',
    );
});

test('10 distributed Free handles allow independent pending obligations without global Free gate', async () => {
    await restoreDistributedSet();
    await retireFixture(outsider);
    const created = await createFrozenReviewSelection(
        { idempotencyKey: randomUUID(), setId: publicSet, parallelAgents: 10, batchSize: 10 },
        outsider,
        false,
    );
    const assignments = created.assignments!;
    assert.equal(assignments.length, 10);
    assert.deepEqual(
        assignments.map((a) => a.endPosition - a.startPosition),
        [7, 7, 7, 7, 6, 6, 6, 6, 6, 6],
    );
    await assert.rejects(
        completeReviewSession({ reviewSessionId: created.reviewSessionId }, outsider),
        isCode('ASSIGNMENTS_INCOMPLETE'),
    );
    const [left, right] = await Promise.all([
        issueFrozenReviewBatch(created.reviewSessionId, outsider, randomUUID(), assignments[0]!.agentAssignmentId),
        issueFrozenReviewBatch(created.reviewSessionId, outsider, randomUUID(), assignments[1]!.agentAssignmentId),
    ]);
    assert.equal(left.signalIds.length, 7);
    assert.equal(right.signalIds.length, 7);
    const running = await getReviewAssignmentProgress(created.reviewSessionId, outsider);
    assert.equal(running.issued, 14);
    assert.equal(running.pending, 14);
    assert.equal(running.notIssued, 50);
    assert.equal(running.assignments[2]?.status, 'not_started');
    assert.equal(running.assignments[0]?.canIssueNext, false);
    assert.equal(running.assignments[2]?.canIssueNext, true);
    assert.deepEqual(
        await getPendingAssignmentChecks(created.reviewSessionId, outsider, assignments[2]!.agentAssignmentId),
        [],
    );
    await assert.rejects(
        completeReviewSession({ reviewSessionId: created.reviewSessionId }, outsider),
        isCode('ASSIGNMENTS_INCOMPLETE'),
    );
});

test('assignment FK, frozen bounds and non-overlap are enforced by PostgreSQL', async () => {
    await restoreDistributedSet();
    // Prior frozen-selection test installed an impossible premium threshold.
    // Clear its disposable fixture before making a second owner's selection.
    await db.delete(ThresholdPolicies_Table).where(eq(ThresholdPolicies_Table.userId, another));
    const a = await newSelection(owner, { parallelAgents: 2, batchSize: 10 });
    const b = await newSelection(another, { parallelAgents: 2, batchSize: 10 });
    const aId = a.assignments![0]!.agentAssignmentId;
    const bId = b.assignments![0]!.agentAssignmentId;
    await assert.rejects(
        db.insert(ReviewAgentAssignments_Table).values({
            reviewSessionId: a.reviewSessionId,
            slot: 3,
            startPosition: 1,
            endPosition: 4,
            nextPosition: 1,
        }),
        'overlap is denied even for a direct SQL caller',
    );
    await assert.rejects(
        db.insert(ReviewAgentAssignments_Table).values({
            reviewSessionId: a.reviewSessionId,
            slot: 3,
            startPosition: 64,
            endPosition: 65,
            nextPosition: 64,
        }),
        'out-of-selection assignment is denied',
    );
    await assert.rejects(
        db.insert(SignalDeliveries_Table).values({
            reviewSessionId: a.reviewSessionId,
            agentAssignmentId: bId,
            idempotencyKey: randomUUID(),
            issuanceFingerprint: '0'.repeat(64),
            isPremium: true,
        }),
        'composite session+assignment FK rejects a foreign review handle',
    );
    await assert.rejects(
        db.insert(ReviewAgentAssignments_Table).values({
            reviewSessionId: b.reviewSessionId,
            slot: 3,
            startPosition: 0,
            endPosition: 3,
            nextPosition: 0,
        }),
    );
    const key = randomUUID();
    const outcomes = await Promise.allSettled([
        issueFrozenReviewBatch(a.reviewSessionId, owner, key, aId),
        issueFrozenReviewBatch(a.reviewSessionId, owner, randomUUID(), aId),
    ]);
    assert.equal(outcomes.filter((result) => result.status === 'fulfilled').length, 1);
    assert.equal(outcomes.filter((result) => result.status === 'rejected').length, 1);
    const [assignment] = await db
        .select()
        .from(ReviewAgentAssignments_Table)
        .where(eq(ReviewAgentAssignments_Table.id, aId));
    assert.equal(assignment?.nextPosition, 10);
    const checks = await db
        .select({ id: ReviewChecks_Table.id })
        .from(ReviewChecks_Table)
        .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
        .where(eq(SignalDeliveries_Table.agentAssignmentId, aId));
    assert.equal(checks.length, 10, 'competing distinct issuance keys cannot duplicate positions');
});

test('distribution validation rejects oversubscription before storing a session', async () => {
    await restoreDistributedSet();
    const creationKey = randomUUID();
    await assert.rejects(
        newSelection(owner, { idempotencyKey: creationKey, parallelAgents: 2, selectionLimit: 1 }),
        isCode('ASSIGNMENT_OVERSUBSCRIBED'),
    );
    assert.equal(
        (await db.select().from(ReviewSessions_Table).where(eq(ReviewSessions_Table.creationKey, creationKey))).length,
        0,
    );
});

test('a contribution restriction denies only NEW distributed creation; same-key recovery stays available', async () => {
    await restoreDistributedSet();
    const key = randomUUID();
    const intent = { idempotencyKey: key, setId: publicSet, batchSize: 20, parallelAgents: 3 };
    const created = await newSelection(owner, intent);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await db.insert(ContributionRestrictions_Table).values({ userId: owner, expiresAt });
    try {
        const replay = await createFrozenReviewSelection(intent, owner, true);
        assert.equal(replay.reviewSessionId, created.reviewSessionId);
        assert.deepEqual(replay.assignments, created.assignments);
        await assert.rejects(
            createFrozenReviewSelection({ ...intent, idempotencyKey: randomUUID() }, owner, true),
            isCode('CONTRIBUTION_RESTRICTED'),
        );
        const firstHandle = created.assignments![0]!.agentAssignmentId;
        const receipt = await issueFrozenReviewBatch(created.reviewSessionId, owner, randomUUID(), firstHandle);
        assert.equal(receipt.signalIds.length, 20, 'restriction must not obstruct already assigned investigation work');
        assert.equal((await getPendingAssignmentChecks(created.reviewSessionId, owner, firstHandle)).length, 1);
        assert.equal((await reportBatch(receipt, owner)).isReported, true);
    } finally {
        await db.delete(ContributionRestrictions_Table).where(eq(ContributionRestrictions_Table.userId, owner));
    }
});

test('issued text is revision-pinned; later edits affect only not-yet-issued positions and recovery is read-only', async () => {
    const selected = ids.signals.slice(0, 11);
    const firstId = selected[0]!;
    const lastId = selected[10]!;
    const original = await db
        .select({
            id: Signals_Table.id,
            detection: Signals_Table.detection,
            revisionId: Signals_Table.publishedRevisionId,
        })
        .from(Signals_Table)
        .where(inArray(Signals_Table.id, [firstId, lastId]));
    const initial = new Map(original.map((row) => [row.id, row]));
    const frozen = await newSelection(owner, { setId: undefined, signalIds: selected, batchSize: 10 });
    const beforeIssue = 'Revised after selection but before first issuance';
    await db.update(Signals_Table).set({ detection: beforeIssue }).where(eq(Signals_Table.id, firstId));
    const [published] = await db
        .select({ id: Signals_Table.publishedRevisionId })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, firstId));
    assert.notEqual(published!.id, initial.get(firstId)!.revisionId);

    const issuanceKey = randomUUID();
    const first = await issueFrozenReviewBatch(frozen.reviewSessionId, owner, issuanceKey);
    const issued = await nextReviewBatch(
        { reviewSessionId: frozen.reviewSessionId, idempotencyKey: issuanceKey },
        owner,
    );
    assert.equal(issued.status, 'delivery');
    assert.equal(issued.signals[0]?.detection, beforeIssue);
    assert.equal(issued.signals[0]?.signalRevisionId, published!.id);
    assert.ok(issued.signals[0]?.signalRevisionNumber);

    const afterIssue = 'Edited after issuance, must not leak into recovery';
    const futureText = 'New version for not-yet-issued final position';
    await db.update(Signals_Table).set({ detection: afterIssue }).where(eq(Signals_Table.id, firstId));
    await db.update(Signals_Table).set({ detection: futureText }).where(eq(Signals_Table.id, lastId));
    const [statBefore] = await db
        .select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, firstId),
                eq(SignalStatistics_Table.parameter, 'delivery'),
                eq(SignalStatistics_Table.value, 'served'),
            ),
        );
    const pending = await getPendingReviewSignals({ reviewSessionId: frozen.reviewSessionId }, owner);
    assert.equal(pending.deliveries[0]?.signals[0]?.detection, beforeIssue);
    assert.equal(pending.deliveries[0]?.signals[0]?.signalRevisionId, published!.id);
    const retried = await nextReviewBatch(
        { reviewSessionId: frozen.reviewSessionId, idempotencyKey: issuanceKey },
        owner,
    );
    assert.equal(retried.requestId, first.requestId);
    assert.equal(retried.signals[0]?.detection, beforeIssue);
    const [statAfter] = await db
        .select({ count: SignalStatistics_Table.count })
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, firstId),
                eq(SignalStatistics_Table.parameter, 'delivery'),
                eq(SignalStatistics_Table.value, 'served'),
            ),
        );
    assert.equal(statAfter?.count, statBefore?.count, 'pure recovery/replay must not increment served counters');

    const beforeMetadata = await db
        .select({ id: SignalRevisions_Table.id })
        .from(SignalRevisions_Table)
        .where(eq(SignalRevisions_Table.signalId, firstId));
    await db.update(Signals_Table).set({ weight: 77, rating: 0.5 }).where(eq(Signals_Table.id, firstId));
    const afterMetadata = await db
        .select({ id: SignalRevisions_Table.id })
        .from(SignalRevisions_Table)
        .where(eq(SignalRevisions_Table.signalId, firstId));
    assert.deepEqual(afterMetadata, beforeMetadata, 'scores and weight must not publish new text');

    await reportBatch(first, owner);
    const secondKey = randomUUID();
    const second = await issueFrozenReviewBatch(frozen.reviewSessionId, owner, secondKey);
    const next = await nextReviewBatch({ reviewSessionId: frozen.reviewSessionId, idempotencyKey: secondKey }, owner);
    assert.deepEqual(second.signalIds, [lastId]);
    assert.equal(next.signals[0]?.detection, futureText);
    assert.notEqual(next.signals[0]?.signalRevisionId, initial.get(lastId)!.revisionId);
    await reportBatch(second, owner);
});

test('publication revisions are immutable, increasing and independently fetchable by stable UUID', async () => {
    const signalId = ids.signals[40]!;
    const [before] = await db
        .select({
            number: SignalRevisions_Table.revisionNumber,
            id: SignalRevisions_Table.id,
            content: SignalRevisions_Table.content,
        })
        .from(SignalRevisions_Table)
        .where(eq(SignalRevisions_Table.signalId, signalId))
        .orderBy(SignalRevisions_Table.revisionNumber);
    assert.equal(before?.number, 1, 'fresh fixture signal was initially published as revision 1');

    const updatedTexts = ['Concurrent editorial change A', 'Concurrent editorial change B'];
    await Promise.all(
        updatedTexts.map((detection) =>
            db.update(Signals_Table).set({ detection }).where(eq(Signals_Table.id, signalId)),
        ),
    );
    const versions = await db
        .select({
            id: SignalRevisions_Table.id,
            number: SignalRevisions_Table.revisionNumber,
            content: SignalRevisions_Table.content,
        })
        .from(SignalRevisions_Table)
        .where(eq(SignalRevisions_Table.signalId, signalId))
        .orderBy(SignalRevisions_Table.revisionNumber);
    assert.deepEqual(
        versions.map((row) => row.number),
        [1, 2, 3],
        'concurrent publishers must not fork, skip, or overwrite revision numbering',
    );
    const [currentSignal] = await db
        .select({ id: Signals_Table.publishedRevisionId })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, signalId));
    assert.equal(currentSignal?.id, versions[2]?.id);
    const revision1 = await getPublishedSignalRevision({ id: signalId, revisionNumber: 1 });
    const revision3 = await getPublishedSignalRevision({ id: signalId, revisionNumber: 3 });
    assert.equal(revision1?.signalRevisionId, before?.id);
    assert.equal(revision1?.isCurrent, false);
    assert.equal(revision3?.signalRevisionId, versions[2]?.id);
    assert.equal(revision3?.isCurrent, true);
    assert.equal(revision3?.detection, versions[2]?.content?.detection);
    assert.equal(await getPublishedSignalRevision({ id: signalId, revisionNumber: 4 }), null);
    await assert.rejects(
        db.update(SignalRevisions_Table).set({ revisionNumber: 99 }).where(eq(SignalRevisions_Table.id, before!.id)),
        'published revision content and identity must be immutable even for direct database writes',
    );
    await assert.rejects(
        db.delete(SignalRevisions_Table).where(eq(SignalRevisions_Table.id, before!.id)),
        'a standalone published revision delete cannot rewrite history',
    );
});

test('issued checks require immutable revision identity; null writes fail at DB boundary', async () => {
    const signalId = ids.signals[41]!;
    const review = await newSelection(owner, { setId: undefined, signalIds: [signalId] });
    const delivery = await issueFrozenReviewBatch(review.reviewSessionId, owner, randomUUID());
    const [check] = await db
        .select({ id: ReviewChecks_Table.id, signalRevisionId: ReviewChecks_Table.signalRevisionId })
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, delivery.requestId));
    assert.ok(check?.signalRevisionId);
    await assert.rejects(
        db
            .update(ReviewChecks_Table)
            .set({ signalRevisionId: null as unknown as string })
            .where(eq(ReviewChecks_Table.id, check.id)),
        'An issued revision must never become unknown',
    );
    const pending = await getPendingReviewSignals({ reviewSessionId: review.reviewSessionId }, owner);
    assert.equal(pending.deliveries[0]?.signals[0]?.signalRevisionId, check.signalRevisionId);
    await reportBatch(delivery, owner);
});

test('owner-first concurrent report/next_batch and unrelated-owner issuance keep revisions and counters consistent', async () => {
    const frozen = await newSelection(owner, {
        setId: undefined,
        signalIds: ids.signals.slice(0, 22),
        parallelAgents: 2,
        batchSize: 10,
    });
    const [assignmentA, assignmentB] = frozen.assignments!;
    const first = await issueFrozenReviewBatch(
        frozen.reviewSessionId,
        owner,
        randomUUID(),
        assignmentA!.agentAssignmentId,
    );
    const secondKey = randomUUID();

    // Actual report (owner -> scoring -> review) races another assignment's
    // actual issuance (owner -> review -> immutable signal revision).
    const [reported, second] = await Promise.all([
        reportBatch(first, owner),
        issueFrozenReviewBatch(frozen.reviewSessionId, owner, secondKey, assignmentB!.agentAssignmentId),
    ]);
    assert.equal(reported.isReported, true);
    assert.equal(second.signalIds.length, 10);
    assert.notEqual(second.requestId, first.requestId);

    const countServed = async (signalId: string) => {
        const [count] = await db
            .select({ value: SignalStatistics_Table.count })
            .from(SignalStatistics_Table)
            .where(
                and(
                    eq(SignalStatistics_Table.signalId, signalId),
                    eq(SignalStatistics_Table.parameter, 'delivery'),
                    eq(SignalStatistics_Table.value, 'served'),
                ),
            );
        return count?.value ?? 0;
    };
    const servedBeforeRetry = await countServed(second.signalIds[0]!);
    const replay = await issueFrozenReviewBatch(
        frozen.reviewSessionId,
        owner,
        secondKey,
        assignmentB!.agentAssignmentId,
    );
    assert.deepEqual(replay, second);
    assert.equal(await countServed(second.signalIds[0]!), servedBeforeRetry);

    // Owner A holds a transaction lock; a second A issuance must wait for
    // the owner BEFORE taking any scoring lock or touching its review.
    // Unrelated B can issue DISJOINT signals in the meantime. This would
    // time out with a global issuance scoring mutex.
    const nextSignalCountBefore = await countServed(ids.signals[10]!);
    const unrelated = await newSelection(another, {
        setId: undefined,
        signalIds: ids.signals.slice(30, 32),
        batchSize: 10,
    });
    let unlockOwner!: () => void;
    let ownerLocked!: () => void;
    const blocker = new Promise<void>((resolve) => {
        unlockOwner = resolve;
    });
    const acquired = new Promise<void>((resolve) => {
        ownerLocked = resolve;
    });
    const held = db.transaction(async (tx) => {
        await getContributionEntitlementInTransaction(tx, owner);
        ownerLocked();
        await blocker;
    });
    let pending: ReturnType<typeof issueFrozenReviewBatch> | undefined;
    try {
        await acquired;
        const key = randomUUID();
        pending = issueFrozenReviewBatch(frozen.reviewSessionId, owner, key, assignmentA!.agentAssignmentId);
        let completedWhileLocked = false;
        void pending.then(
            () => {
                completedWhileLocked = true;
            },
            () => {
                completedWhileLocked = true;
            },
        );
        const unrelatedKey = randomUUID();
        const result = await Promise.race([
            issueFrozenReviewBatch(unrelated.reviewSessionId, another, unrelatedKey).then((value) => ({ value })),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
        ]);
        assert.ok(result, 'unrelated owner must not wait for this owner or a global issuance lock');
        assert.equal(result.value.signalIds.length, 2);
        assert.equal(completedWhileLocked, false, "owner lock blocks this owner's next batch");
    } finally {
        unlockOwner();
        await held;
    }
    const next = await pending!;
    assert.equal(next.signalIds.length, 1);
    const [check] = await db
        .select({ revision: ReviewChecks_Table.signalRevisionId })
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, next.requestId));
    assert.ok(check?.revision, 'the next batch still pins the exact published revision');
    assert.equal(await countServed(next.signalIds[0]!), nextSignalCountBefore + 1);
});
