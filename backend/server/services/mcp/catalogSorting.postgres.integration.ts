import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import {
    Signals_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalStatistics_Table,
} from '@iron-bro/db/restricted';
import { MIN_PUBLIC_STATISTICS_DELIVERIES } from '../../constants/statistics.constants.js';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { listPublishedSignals } from '../signals/signal.service.js';

if (!process.env.DATABASE_URL) throw new Error('Catalog sorting integration requires DATABASE_URL');

const weight = [-6, 0, 3, 3, 10, -1, 0, 7, -9, 1, 3, 2, 999, -999, 50, -50];
const rating = [-0.5, 2.25, 0, 2.25, -2.5, 1, 0, 8.5, 0.75, -1, 3, 5, -999, 999, 8.5, 0];
const performanceScore = [0, -7.75, 11.5, 11.5, -0.125, 2, 0, 3, -3, 6, 2, 1, 1000, -1000, 400, -400];
const scores = { weight, rating, performanceScore };
const publicationDate = (ordinal: number) => new Date(Date.UTC(2026, 0, 1 + ((ordinal * 3) % 7)));
type ScoreName = keyof typeof scores;
type Fixture = { id: string; index: number; category: 'ALY'; ordinal: number; published: boolean };

let setId: string;
let fixtures: Fixture[] = [];

before(async () => {
    const suffix = randomUUID().replaceAll('-', '');
    const [set] = await db
        .insert(SignalSets_Table)
        .values({ slug: 'catalog-sort-' + suffix, name: 'Public scoring sort fixture' })
        .returning({ id: SignalSets_Table.id });
    if (!set) throw new Error('Failed to create isolated signal set');
    setId = set.id;
    const rows = await db
        .insert(Signals_Table)
        .values(
            weight.map((value, ordinal) => ({
                slug: 'catalog-sorting-' + suffix + '-' + ordinal,
                name: 'Score catalog signal ' + ordinal,
                summary: 'Public score sort integration fixture',
                source: 'human' as const,
                category: 'ALY' as const,
                areas: [ordinal % 2 === 0 ? ('backend' as const) : ('frontend' as const)],
                languages: ['typescript'] as ['typescript'],
                problem: 'Score ordering must be stable',
                consequences: 'Cursor can skip or repeat a signal',
                detection: 'Compare real SQL pages against a fully ordered fixture',
                recommendations: 'Use SQL keyset comparisons before pagination',
                exceptions: 'None',
                createdAt: publicationDate(ordinal),
                weight: value,
                rating: rating[ordinal]!,
                performanceScore: performanceScore[ordinal]!,
            })),
        )
        .returning({
            id: Signals_Table.id,
            slug: Signals_Table.slug,
            index: Signals_Table.index,
            category: Signals_Table.category,
        });
    fixtures = rows.map((row) => {
        const ordinal = Number(row.slug.slice(row.slug.lastIndexOf('-') + 1));
        return { id: row.id, index: row.index, category: row.category as 'ALY', ordinal, published: ordinal < 12 };
    });
    await db.insert(SignalSetMembers_Table).values(fixtures.map(({ id }) => ({ setId, signalId: id })));
    await db.insert(SignalStatistics_Table).values(
        fixtures
            .filter((row) => row.ordinal < 15)
            .map((row) => ({
                signalId: row.id,
                parameter: 'delivery' as const,
                value: 'served',
                count: row.published ? MIN_PUBLIC_STATISTICS_DELIVERIES : MIN_PUBLIC_STATISTICS_DELIVERIES - 1,
            })),
    );
});

after(async () => {
    try {
        if (setId) await db.delete(SignalSets_Table).where(eq(SignalSets_Table.id, setId));
        if (fixtures.length)
            await db.delete(Signals_Table).where(
                inArray(
                    Signals_Table.id,
                    fixtures.map((f) => f.id),
                ),
            );
    } finally {
        await closeDatabaseConnection();
    }
});

function expectedIds(sortBy: ScoreName, sortOrder: 'asc' | 'desc') {
    return [...fixtures]
        .sort((a, b) => {
            if (a.published !== b.published) return a.published ? -1 : 1;
            if (a.published && b.published) {
                const delta = scores[sortBy][a.ordinal]! - scores[sortBy][b.ordinal]!;
                if (delta !== 0) return sortOrder === 'asc' ? Math.sign(delta) : -Math.sign(delta);
            }
            return a.index - b.index || a.id.localeCompare(b.id);
        })
        .map((f) => f.id);
}

test('SQL-first score sort: 3 persisted metrics, both directions, signed/tied scores and all pages/cursors', async () => {
    for (const sortBy of ['weight', 'rating', 'performanceScore'] as const) {
        for (const sortOrder of ['asc', 'desc'] as const) {
            const ordered = expectedIds(sortBy, sortOrder);
            const base = { setId, sortBy, sortOrder, limit: 4 };
            const byPage: string[] = [];
            for (let page = 1; page <= 4; page++) {
                const data = await listPublishedSignals({ ...base, page });
                assert.equal(data.totalCount, fixtures.length);
                assert.equal(data.signals.length, 4);
                byPage.push(...data.signals.map((signal) => signal.id));
                for (const signal of data.signals) {
                    assert.equal(Object.hasOwn(signal, 'weight'), false);
                    assert.equal(Object.hasOwn(signal, 'sortRank'), false);
                    assert.equal(Object.hasOwn(signal, 'sortScore'), false);
                }
            }
            assert.deepEqual(byPage, ordered, sortBy + ' ' + sortOrder + ': numbered pages');

            const byCursor: string[] = [];
            let cursor: string | undefined;
            do {
                const data = await listPublishedSignals({ ...base, ...(cursor ? { cursor } : {}) });
                assert.equal(data.totalCount, fixtures.length);
                byCursor.push(...data.signals.map((signal) => signal.id));
                cursor = data.nextCursor ?? undefined;
            } while (cursor);
            assert.deepEqual(byCursor, ordered, sortBy + ' ' + sortOrder + ': cursor traversal');
            assert.equal(new Set(byCursor).size, fixtures.length, 'no duplicates or omissions');

            const first = await listPublishedSignals(base);
            assert.ok(first.nextCursor);
            await assert.rejects(
                listPublishedSignals({
                    ...base,
                    sortOrder: sortOrder === 'asc' ? 'desc' : 'asc',
                    cursor: first.nextCursor!,
                }),
                /Cursor|cursor/,
            );
            await assert.rejects(
                listPublishedSignals({ ...base, languages: 'python', cursor: first.nextCursor! }),
                /Cursor|cursor/,
            );
        }
    }
});

test('default publication ordering, exact set/facet totals, and disclosure threshold remain unchanged', async () => {
    const initial = await listPublishedSignals({ setId, sortBy: 'publishedAt', sortOrder: 'desc', limit: 24 });
    assert.equal(initial.totalCount, fixtures.length);
    assert.deepEqual(
        initial.signals.map((s) => s.id),
        [...fixtures]
            .sort((a, b) => publicationDate(b.ordinal).getTime() - publicationDate(a.ordinal).getTime() || b.index - a.index || b.id.localeCompare(a.id))
            .map((s) => s.id),
    );

    const filtered = await listPublishedSignals({
        setId,
        area: 'frontend',
        languages: 'typescript',
        sortBy: 'rating',
        limit: 24,
    });
    assert.equal(filtered.totalCount, fixtures.filter((f) => f.ordinal % 2 === 1).length);
    assert.equal(filtered.signals.length, filtered.totalCount);
    const ascending = await listPublishedSignals({ setId, sortBy: 'weight', sortOrder: 'asc', limit: 24 });
    const descending = await listPublishedSignals({ setId, sortBy: 'weight', sortOrder: 'desc', limit: 24 });
    const suppressed = [...fixtures]
        .filter((f) => !f.published)
        .sort((a, b) => a.index - b.index)
        .map((f) => f.id);
    assert.deepEqual(
        ascending.signals.slice(-suppressed.length).map((s) => s.id),
        suppressed,
    );
    assert.deepEqual(
        descending.signals.slice(-suppressed.length).map((s) => s.id),
        suppressed,
    );
});

test('Consensus sort has stable ASC/DESC cursor pages, ties and unavailable evidence last', async () => {
    const evidence = new Map<number, number>([
        [0, 80],
        [1, 20],
        [2, 80],
        [3, 0],
        [12, 100], // Hidden delivery counts must not reveal private scores.
    ]);
    for (const fixture of fixtures) {
        await db
            .update(Signals_Table)
            .set({ consensusScore: evidence.get(fixture.ordinal) ?? null })
            .where(eq(Signals_Table.id, fixture.id));
    }

    for (const sortOrder of ['asc', 'desc'] as const) {
        const expected = [...fixtures]
            .sort((a, b) => {
                const aScore = a.published ? evidence.get(a.ordinal) : undefined;
                const bScore = b.published ? evidence.get(b.ordinal) : undefined;
                if ((aScore === undefined) !== (bScore === undefined)) return aScore === undefined ? 1 : -1;
                if (aScore !== undefined && bScore !== undefined && aScore !== bScore)
                    return sortOrder === 'asc' ? aScore - bScore : bScore - aScore;
                return a.index - b.index || a.id.localeCompare(b.id);
            })
            .map((fixture) => fixture.id);
        const input = { setId, sortBy: 'consensusScore' as const, sortOrder, limit: 4 };
        const pages: string[] = [];
        const cursors: string[] = [];
        for (let page = 1; page <= 4; page++) {
            const result = await listPublishedSignals({ ...input, page });
            pages.push(...result.signals.map((signal) => signal.id));
        }
        let cursor: string | undefined;
        do {
            const page = await listPublishedSignals({ ...input, ...(cursor ? { cursor } : {}) });
            cursors.push(...page.signals.map((signal) => signal.id));
            cursor = page.nextCursor ?? undefined;
        } while (cursor);
        assert.deepEqual(pages, expected, sortOrder + ': numbered pages');
        assert.deepEqual(cursors, expected, sortOrder + ': cursor pages');
        assert.equal(new Set(cursors).size, fixtures.length);
        const first = await listPublishedSignals(input);
        await assert.rejects(
            listPublishedSignals({ ...input, sortBy: 'rating', cursor: first.nextCursor! }),
            /Cursor|cursor/,
        );
    }
});

test('publication date sorts all signals before pagination independently of score disclosure', async () => {
    for (const sortOrder of ['asc', 'desc'] as const) {
        const expected = [...fixtures].sort((a, b) => {
            const delta = publicationDate(a.ordinal).getTime() - publicationDate(b.ordinal).getTime();
            return (sortOrder === 'asc' ? delta : -delta) ||
                (sortOrder === 'asc' ? a.index - b.index || a.id.localeCompare(b.id) : b.index - a.index || b.id.localeCompare(a.id));
        }).map((fixture) => fixture.id);
        const input = { setId, sortBy: 'publishedAt' as const, sortOrder, limit: 4 };
        const pages: string[] = [];
        const cursors: string[] = [];
        for (let page = 1; page <= 4; page++) {
            const result = await listPublishedSignals({ ...input, page });
            assert.equal(result.totalCount, fixtures.length);
            pages.push(...result.signals.map((signal) => signal.id));
        }
        let cursor: string | undefined;
        do {
            const page = await listPublishedSignals({ ...input, ...(cursor ? { cursor } : {}) });
            cursors.push(...page.signals.map((signal) => signal.id));
            cursor = page.nextCursor ?? undefined;
        } while (cursor);
        assert.deepEqual(pages, expected);
        assert.deepEqual(cursors, expected);
        assert.equal(new Set(cursors).size, fixtures.length);
    }
});

test('equal publication timestamps reverse the category index order for newest-first', async () => {
    const timestamp = publicationDate(0).getTime();
    const sameDay = fixtures.filter((row) => publicationDate(row.ordinal).getTime() === timestamp);
    assert.ok(sameDay.length >= 2, 'fixture contains at least two signals with the same publication time');
    const oldestFirst = await listPublishedSignals({ setId, sortBy: 'publishedAt', sortOrder: 'asc', limit: 24 });
    const newestFirst = await listPublishedSignals({ setId, sortBy: 'publishedAt', sortOrder: 'desc', limit: 24 });
    const ascendingMatches = oldestFirst.signals.filter((row) => sameDay.some((fixture) => fixture.id === row.id));
    const descendingMatches = newestFirst.signals.filter((row) => sameDay.some((fixture) => fixture.id === row.id));
    assert.deepEqual(
        descendingMatches.map((row) => row.id),
        [...ascendingMatches].reverse().map((row) => row.id),
    );
});
