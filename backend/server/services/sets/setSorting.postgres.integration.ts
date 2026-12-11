import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { countDistinct, eq, inArray } from 'drizzle-orm';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';
import { ListSignalSets_Output_Schema } from '@iron-bro/contracts/api';
import type { ListSignalSets_Input } from '@iron-bro/contracts/api';
import {
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalDeliveries_Table,
    SignalDeliveryOwnerKeys_Table,
    ReviewSessions_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { createApp } from '../../app.js';
import { MIN_PUBLIC_STATISTICS_DELIVERIES } from '../../constants/statistics.constants.js';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { listAllSignalSets, listSignalSets } from './set.service.js';
import { listPublishedSignals } from '../signals/signal.service.js';

if (!process.env.DATABASE_URL) throw new Error('Signal Set sort PostgreSQL integration requires DATABASE_URL');

const fixtureScores = [
    { weight: -5, rating: 10, performanceScore: 0, deliveries: 10 },
    { weight: 2, rating: -1, performanceScore: 7, deliveries: 10 },
    { weight: 0, rating: 0, performanceScore: -3, deliveries: 10 },
    { weight: 2, rating: 0, performanceScore: 7, deliveries: 10 },
    { weight: 9, rating: 3, performanceScore: 2, deliveries: 10 },
    { weight: -3, rating: 8, performanceScore: 2, deliveries: 10 },
    { weight: 1000, rating: -1000, performanceScore: 1000, deliveries: 9 },
    { weight: -999, rating: 999, performanceScore: -999, deliveries: 0 },
    { weight: 0, rating: 0, performanceScore: 0, deliveries: 0 },
    { weight: 9, rating: -10, performanceScore: 900, deliveries: 0 },
] as const;

const suffix = randomUUID().replaceAll('-', '');
const language = `sort-test-${suffix}`;
const framework = `sort-framework-${suffix}`;
const exclusiveLanguage = `exclusive-language-${suffix}`;
const filters: ListSignalSets_Input = {
    type: 'dynamic',
    category: 'ALY',
    area: 'backend',
    languages: language,
    frameworks: framework,
};
const app = createApp();
let fixtureUserId: string | undefined;
let fixtureSetIds: string[] = [];
let fixtureSignalIds: string[] = [];
let fixtureDeliveryIds: string[] = [];
let fixtureReviewSessionId: string | undefined;

before(async () => {
    const [user] = await db
        .insert(Users_Table)
        .values({
            authIssuer: 'public-set-score-sort-integration',
            authSubject: randomUUID(),
        })
        .returning({ id: Users_Table.id });
    assert.ok(user);
    fixtureUserId = user.id;
    const sets = await db
        .insert(SignalSets_Table)
        .values(
            fixtureScores.map((score, i) => ({
                slug: `sort-fixture-${i}-${suffix}`,
                name: `Sort fixture ${String.fromCharCode(65 + i)} ${suffix}`,
                type: 'dynamic' as const,
                weight: score.weight,
                rating: score.rating,
                performanceScore: score.performanceScore,
            })),
        )
        .returning({ id: SignalSets_Table.id });
    fixtureSetIds = sets.map((set) => set.id);
    assert.equal(fixtureSetIds.length, fixtureScores.length);

    const signals = await db
        .insert(Signals_Table)
        .values(
            fixtureScores.map((_, i) => ({
                slug: `sort-member-${i}-${suffix}`,
                name: `Sort member ${i} ${suffix}`,
                summary: 'Public score order integration fixture',
                source: 'human' as const,
                category: 'ALY' as const,
                areas: ['backend'],
                languages: [language],
                frameworks: [framework],
                problem: 'Invalid sorting can leak review statistics',
                consequences: 'Suppressed statistics become inferable',
                detection: 'Check ordering before paginated public disclosure',
                recommendations: 'Order only sets meeting the public delivery gate',
                exceptions: 'Default alphabetical listing is always allowed',
            })),
        )
        .returning({ id: Signals_Table.id });
    fixtureSignalIds = signals.map((signal) => signal.id);
    await db.insert(SignalSetMembers_Table).values(
        signals.map((signal, i) => ({
            setId: fixtureSetIds[i]!,
            signalId: signal.id,
        })),
    );

    // Two-member fixtures prove filters cannot match different members of the
    // same set; explicitly agnostic members must still match concrete searches.
    const additional = await db
        .insert(Signals_Table)
        .values([
            {
                slug: `sort-other-member-${suffix}`,
                name: `Other member ${suffix}`,
                summary: 'Separate member must not satisfy unrelated facets',
                source: 'human' as const,
                category: 'AIE' as const,
                areas: ['frontend' as const],
                languages: [exclusiveLanguage],
                frameworks: ['other-framework'],
                problem: 'Cross-member filtering gives false positives',
                consequences: 'A set incorrectly appears in the catalog',
                detection: 'Apply filters that are split between two members',
                recommendations: 'Require one matching member for every facet',
                exceptions: 'A genuinely matching member is allowed',
            },
            {
                slug: `sort-agnostic-member-${suffix}`,
                name: `Agnostic member ${suffix}`,
                summary: 'Explicitly agnostic applicability should match concrete searches',
                source: 'human' as const,
                category: 'AIE' as const,
                areas: ['frontend' as const],
                architectureStyles: ['agnostic'],
                languages: ['agnostic'],
                frameworks: ['agnostic'],
                problem: 'Agnostic signals can disappear in narrow filtering',
                consequences: 'Relevant general advice is omitted',
                detection: 'Query the catalog with explicit technology filters',
                recommendations: 'Include explicitly agnostic applicability',
                exceptions: 'Selecting agnostic only must be exact',
            },
        ])
        .returning({ id: Signals_Table.id });
    assert.equal(additional.length, 2);
    fixtureSignalIds.push(...additional.map((signal) => signal.id));
    await db.insert(SignalSetMembers_Table).values([
        { setId: fixtureSetIds[0]!, signalId: additional[0]!.id },
        { setId: fixtureSetIds[1]!, signalId: additional[1]!.id },
    ]);

    const [review] = await db
        .insert(ReviewSessions_Table)
        .values({ userId: user.id, createdTier: 'premium', visibility: 'private', selectionSnapshot: {} })
        .returning({ id: ReviewSessions_Table.id });
    assert.ok(review);
    fixtureReviewSessionId = review.id;
    const deliveries = fixtureScores.flatMap((score, i) =>
        Array.from({ length: score.deliveries }, () => ({
            reviewSessionId: review.id,
            signalSetId: fixtureSetIds[i]!,
            idempotencyKey: randomUUID(),
            issuanceFingerprint: 'a'.repeat(64),
            isPremium: true,
        })),
    );
    const insertedDeliveries = await db.transaction(async (tx) => {
        const created = await tx.insert(SignalDeliveries_Table).values(deliveries).returning({
            id: SignalDeliveries_Table.id,
            idempotencyKey: SignalDeliveries_Table.idempotencyKey,
        });
        await tx.insert(SignalDeliveryOwnerKeys_Table).values(
            created.map((delivery) => ({
                userId: user.id,
                idempotencyKey: delivery.idempotencyKey,
                signalDeliveryId: delivery.id,
            })),
        );
        return created;
    });
    fixtureDeliveryIds = insertedDeliveries.map((delivery) => delivery.id);
});

after(async () => {
    try {
        // Scope every delete to generated fixture IDs. Never truncate or reset the
        // shared DB: repeated local Postgres test runs must not alter real catalog data.
        // Reverse FK order: deliveries -> memberships -> signals -> sets -> user.
        if (fixtureDeliveryIds.length) {
            await db.delete(SignalDeliveries_Table).where(inArray(SignalDeliveries_Table.id, fixtureDeliveryIds));
        }
        if (fixtureReviewSessionId)
            await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.id, fixtureReviewSessionId));
        if (fixtureSetIds.length) {
            await db.delete(SignalSetMembers_Table).where(inArray(SignalSetMembers_Table.setId, fixtureSetIds));
        }
        if (fixtureSignalIds.length) {
            await db.delete(Signals_Table).where(inArray(Signals_Table.id, fixtureSignalIds));
        }
        if (fixtureSetIds.length) {
            await db.delete(SignalSets_Table).where(inArray(SignalSets_Table.id, fixtureSetIds));
        }
        if (fixtureUserId) {
            await db.delete(Users_Table).where(eq(Users_Table.id, fixtureUserId));
        }

        // Teardown itself is regression-tested against real PostgreSQL: if a
        // fixture survives, fail the suite before reporting successful cleanup.
        if (fixtureDeliveryIds.length) {
            const remaining = await db
                .select({ id: SignalDeliveries_Table.id })
                .from(SignalDeliveries_Table)
                .where(inArray(SignalDeliveries_Table.id, fixtureDeliveryIds));
            assert.equal(remaining.length, 0, 'fixture MCP deliveries must be removed');
        }
        if (fixtureSetIds.length) {
            const remainingMembers = await db
                .select({ id: SignalSetMembers_Table.setId })
                .from(SignalSetMembers_Table)
                .where(inArray(SignalSetMembers_Table.setId, fixtureSetIds));
            const remainingSets = await db
                .select({ id: SignalSets_Table.id })
                .from(SignalSets_Table)
                .where(inArray(SignalSets_Table.id, fixtureSetIds));
            assert.equal(remainingMembers.length, 0, 'fixture memberships must be removed');
            assert.equal(remainingSets.length, 0, 'fixture public catalog sets must be removed');
        }
        if (fixtureSignalIds.length) {
            const remaining = await db
                .select({ id: Signals_Table.id })
                .from(Signals_Table)
                .where(inArray(Signals_Table.id, fixtureSignalIds));
            assert.equal(remaining.length, 0, 'fixture member signals must be removed');
        }
        if (fixtureUserId) {
            const remaining = await db
                .select({ id: Users_Table.id })
                .from(Users_Table)
                .where(eq(Users_Table.id, fixtureUserId));
            assert.equal(remaining.length, 0, 'fixture user must be removed');
        }
    } finally {
        await closeDatabaseConnection();
    }
});

async function directoryPages(input: ListSignalSets_Input) {
    const first = await listSignalSets({ ...input, page: 1, limit: 24 });
    const all = [...first.sets];
    for (let page = 2; all.length < first.totalCount; page++) {
        const next = await listSignalSets({ ...input, page, limit: 24 });
        assert.equal(next.totalCount, first.totalCount);
        assert.ok(next.sets.length, 'listing must make progress across pages');
        all.push(...next.sets);
    }
    return { all, totalCount: first.totalCount };
}

test('PostgreSQL sorts all metric/direction combinations before pagination without exposing suppressed scores', async () => {
    const alphabetical = await directoryPages(filters);
    assert.ok(alphabetical.totalCount >= 10);
    assert.equal(new Set(alphabetical.all.map((set) => set.id)).size, alphabetical.totalCount);
    for (const id of fixtureSetIds) assert.ok(alphabetical.all.some((set) => set.id === id));
    for (const [i, id] of fixtureSetIds.entries()) {
        const set = alphabetical.all.find((entry) => entry.id === id)!;
        assert.equal(set.performance !== null, fixtureScores[i]!.deliveries >= MIN_PUBLIC_STATISTICS_DELIVERIES);
    }

    const ids = alphabetical.all.map((set) => set.id);
    const values = await db
        .select({
            id: SignalSets_Table.id,
            weight: SignalSets_Table.weight,
            rating: SignalSets_Table.rating,
            performanceScore: SignalSets_Table.performanceScore,
        })
        .from(SignalSets_Table)
        .where(inArray(SignalSets_Table.id, ids));
    const scores = new Map(values.map((row) => [row.id, row]));
    const deliveryRows = await db
        .select({
            id: SignalDeliveries_Table.signalSetId,
            count: countDistinct(SignalDeliveries_Table.id),
        })
        .from(SignalDeliveries_Table)
        .where(inArray(SignalDeliveries_Table.signalSetId, ids))
        .groupBy(SignalDeliveries_Table.signalSetId);
    const counts = new Map(deliveryRows.map((row) => [row.id, row.count]));
    const rank = new Map(ids.map((id, index) => [id, index]));
    const visible = (id: string) => (counts.get(id) ?? 0) >= MIN_PUBLIC_STATISTICS_DELIVERIES;

    assert.deepEqual(
        fixtureScores.map((_, i) => visible(fixtureSetIds[i]!)),
        [true, true, true, true, true, true, false, false, false, false],
        'nine MCP issuances must remain suppressed; ten unlock ranking',
    );

    for (const sortBy of ['weight', 'rating', 'performanceScore'] as const) {
        for (const sortOrder of ['asc', 'desc'] as const) {
            const expected = [...ids].sort((a, b) => {
                if (visible(a) !== visible(b)) return visible(a) ? -1 : 1;
                if (visible(a)) {
                    const delta = scores.get(a)![sortBy] - scores.get(b)![sortBy];
                    if (delta !== 0) return sortOrder === 'asc' ? Math.sign(delta) : -Math.sign(delta);
                }
                return rank.get(a)! - rank.get(b)!;
            });
            const options = { ...filters, sortBy, sortOrder, limit: 4 };
            const first = await listSignalSets({ ...options, page: 1 });
            const second = await listSignalSets({ ...options, page: 2 });
            assert.equal(first.totalCount, alphabetical.totalCount);
            assert.equal(second.totalCount, alphabetical.totalCount);
            assert.deepEqual(
                first.sets.map((set) => set.id),
                expected.slice(0, 4),
            );
            assert.deepEqual(
                second.sets.map((set) => set.id),
                expected.slice(4, 8),
            );
            for (const set of [...first.sets, ...second.sets]) {
                assert.equal(Object.hasOwn(set, 'weight'), false);
                assert.equal(Object.hasOwn(set, 'rating'), false);
                assert.equal(Object.hasOwn(set, 'performanceScore'), false);
            }
        }
    }
    const neutral = await listSignalSets({ ...filters, sortOrder: 'asc', limit: 4 });
    assert.deepEqual(
        neutral.sets.map((set) => set.id),
        ids.slice(0, 4),
    );
});

test('real public HTTP pagination and public response schemas preserve sorting and totalCount', async () => {
    const query = new URLSearchParams({
        type: 'dynamic',
        category: 'ALY',
        area: 'backend',
        languages: language,
        frameworks: framework,
        limit: '4',
        page: '2',
        sortBy: 'rating',
        sortOrder: 'asc',
    });
    const path = `${apiModule.visitor}${visitorRoute.set.index}?${query}`;
    const response = await supertest(app).get(path);
    assert.equal(response.status, 200);
    const payload = ListSignalSets_Output_Schema.parse(response.body);
    assert.ok(payload.totalCount >= fixtureSetIds.length);
    assert.deepEqual(
        payload,
        await listSignalSets({ ...filters, limit: 4, page: 2, sortBy: 'rating', sortOrder: 'asc' }),
    );

    const invalid = await supertest(app).get(path + '&sortBy=weight');
    assert.equal(invalid.status, 400, 'duplicate query arguments must be rejected');
    const unknown = await supertest(app).get(path.replace('sortBy=rating', 'sortBy=privateRating'));
    assert.equal(unknown.status, 400);

    const deliveries = await db
        .select({
            id: SignalDeliveries_Table.signalSetId,
            count: countDistinct(SignalDeliveries_Table.id),
        })
        .from(SignalDeliveries_Table)
        .where(inArray(SignalDeliveries_Table.signalSetId, fixtureSetIds))
        .groupBy(SignalDeliveries_Table.signalSetId);
    assert.deepEqual(
        deliveries.map((row) => row.count).sort((a, b) => a - b),
        [9, 10, 10, 10, 10, 10, 10],
    );
    // Catalog page visits must never count as MCP delivery or unlock a suppressed set.
});

test('Signal Set Consensus sorting ranks observed evidence ahead of unknown or suppressed', async () => {
    const scores = new Map<number, number>([
        [0, 75],
        [1, 25],
        [2, 75],
        [3, 0],
        [6, 100], // Under the public delivery threshold: never rank by private value.
    ]);
    for (const [index, value] of scores)
        await db
            .update(SignalSets_Table)
            .set({ consensusScore: value })
            .where(eq(SignalSets_Table.id, fixtureSetIds[index]!));

    const alphabetically = (await directoryPages(filters)).all;
    const alphabeticalRank = new Map(alphabetically.map((set, index) => [set.id, index]));
    const indexById = new Map(fixtureSetIds.map((id, index) => [id, index]));
    for (const sortOrder of ['asc', 'desc'] as const) {
        const expected = [...alphabetically].sort((a, b) => {
            const aIndex = indexById.get(a.id);
            const bIndex = indexById.get(b.id);
            const aScore =
                aIndex !== undefined && fixtureScores[aIndex]!.deliveries >= MIN_PUBLIC_STATISTICS_DELIVERIES
                    ? scores.get(aIndex)
                    : undefined;
            const bScore =
                bIndex !== undefined && fixtureScores[bIndex]!.deliveries >= MIN_PUBLIC_STATISTICS_DELIVERIES
                    ? scores.get(bIndex)
                    : undefined;
            if ((aScore === undefined) !== (bScore === undefined)) return aScore === undefined ? 1 : -1;
            if (aScore !== undefined && bScore !== undefined && aScore !== bScore)
                return sortOrder === 'asc' ? aScore - bScore : bScore - aScore;
            return alphabeticalRank.get(a.id)! - alphabeticalRank.get(b.id)!;
        });
        const input = { ...filters, sortBy: 'consensusScore' as const, sortOrder, limit: 4 };
        const actual: string[] = [];
        for (let page = 1; actual.length < expected.length; page++) {
            const result = await listSignalSets({ ...input, page });
            assert.ok(result.sets.length);
            actual.push(...result.sets.map((entry) => entry.id));
        }
        assert.deepEqual(
            actual,
            expected.map((entry) => entry.id),
            sortOrder,
        );
    }
});

test('multi-select facets match OR within one facet and AND on one member signal', async () => {
    const baseline = await listSignalSets({ ...filters, limit: 24 });
    const selected = {
        ...filters,
        category: 'ALY,AIE',
        area: 'backend,frontend',
        languages: `${language},python`,
        frameworks: `${framework},react`,
        limit: 24,
    };
    const multi = await listSignalSets(selected);
    assert.equal(multi.totalCount, baseline.totalCount);
    assert.deepEqual(
        multi.sets.map((set) => set.id),
        baseline.sets.map((set) => set.id),
    );

    const signalPage = await listPublishedSignals({
        setId: fixtureSetIds[0]!,
        category: selected.category,
        area: selected.area,
        languages: selected.languages,
        frameworks: selected.frameworks,
        limit: 8,
    });
    assert.equal(signalPage.totalCount, 1);
    assert.deepEqual(
        signalPage.signals.map((signal) => signal.id),
        [fixtureSignalIds[0]],
    );

    const nonMatching = await listSignalSets({
        ...selected,
        category: 'SEC,TST',
    });
    assert.equal(nonMatching.totalCount, 0);
    const noTool = await listSignalSets({ ...selected, tools: 'not-a-fixture-tool' });
    assert.equal(noTool.totalCount, 0);

    // The MCP get_sets tool retains its original scalar matching semantics.
    const mcpLiteral = await listAllSignalSets({ ...filters, languages: `${language},python` });
    assert.equal(mcpLiteral.sets.length, 0);

    const splitAcrossMembers = await listSignalSets({
        type: 'dynamic',
        category: 'AIE',
        languages: language,
        limit: 24,
    });
    assert.equal(
        splitAcrossMembers.sets.some((set) => set.id === fixtureSetIds[0]),
        false,
        'category and language from different members must not satisfy the same set',
    );
    assert.ok(
        splitAcrossMembers.sets.some((set) => set.id === fixtureSetIds[1]),
        'the explicitly agnostic member matches a concrete language filter',
    );
    const selectedAgnostic = await listPublishedSignals({
        setId: fixtureSetIds[1]!,
        languages: 'agnostic',
        limit: 8,
    });
    assert.deepEqual(
        selectedAgnostic.signals.map((signal) => signal.id),
        [fixtureSignalIds.at(-1)],
    );
    const concrete = await listSignalSets({ type: 'dynamic', category: 'AIE', languages: exclusiveLanguage });
    assert.ok(concrete.sets.some((set) => set.id === fixtureSetIds[0]));
});
