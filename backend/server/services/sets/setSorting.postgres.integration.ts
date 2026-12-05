import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { countDistinct, inArray } from 'drizzle-orm';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';
import { ListSignalSets_Output_Schema } from '@iron-bro/contracts/api';
import type { ListSignalSets_Input } from '@iron-bro/contracts/api';
import {
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalDeliveries_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { createApp } from '../../app.js';
import { MIN_PUBLIC_STATISTICS_DELIVERIES } from '../../constants/statistics.constants.js';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { listSignalSets } from './set.service.js';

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
const filters: ListSignalSets_Input = {
    type: 'dynamic',
    category: 'ALY',
    area: 'backend',
    languages: language,
    frameworks: framework,
};
const app = createApp();
let fixtureSetIds: string[] = [];

before(async () => {
    const [user] = await db
        .insert(Users_Table)
        .values({
            authIssuer: 'public-set-score-sort-integration',
            authSubject: randomUUID(),
        })
        .returning({ id: Users_Table.id });
    assert.ok(user);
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
                remediation: 'Order only sets meeting the public delivery gate',
                exceptions: 'Default alphabetical listing is always allowed',
            })),
        )
        .returning({ id: Signals_Table.id });
    await db.insert(SignalSetMembers_Table).values(
        signals.map((signal, i) => ({
            setId: fixtureSetIds[i]!,
            signalId: signal.id,
        })),
    );

    const deliveries = fixtureScores.flatMap((score, i) =>
        Array.from({ length: score.deliveries }, () => ({
            userId: user.id,
            signalSetId: fixtureSetIds[i]!,
            idempotencyKey: randomUUID(),
            issuanceFingerprint: 'a'.repeat(64),
            isPremium: true,
        })),
    );
    await db.insert(SignalDeliveries_Table).values(deliveries);
});

after(async () => {
    await closeDatabaseConnection();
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
