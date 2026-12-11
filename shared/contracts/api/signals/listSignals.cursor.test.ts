import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    ListSignals_Input_Schema,
    SignalListCursor_Schema,
    makeListCursor,
    parseListCursor,
    withPublicCatalogSortDefaults,
    defaultPublicCatalogSort,
} from './listSignals';

const signal = {
    category: 'ARC',
    index: 17,
    id: '00000000-0000-4000-8000-000000000017',
};

const filters = { category: 'ARC' as const, area: 'backend' as const, setId: '00000000-0000-4000-8000-000000000044' };

test('HTTP cursor round-trip preserves UUID position and filter binding, not a signal identity', () => {
    const cursor = makeListCursor(signal, filters);
    assert.ok(cursor.startsWith('v2.'));
    assert.ok(cursor.length < 4096);
    assert.deepEqual(parseListCursor(cursor, filters), { ...signal, rank: 0, score: null });
    assert.equal(ListSignals_Input_Schema.safeParse({ ...filters, cursor }).success, true);
    assert.equal(ListSignals_Input_Schema.parse({ ...filters, limit: 50, cursor }).limit, 8);
    assert.equal(ListSignals_Input_Schema.parse({ ...filters, limit: 24, cursor }).limit, 24);
});

test('HTTP cursor refuses any changed filter combination or malformed position', () => {
    const cursor = makeListCursor(signal, filters);
    const invalid = [
        { ...filters, category: 'SEC', cursor },
        { ...filters, area: 'mcp', cursor },
        { ...filters, setId: '00000000-0000-4000-8000-000000000045', cursor },
        { category: 'ARC', area: 'backend', cursor },
        { ...filters, cursor: 'ARC:17:' + signal.id },
        { ...filters, cursor: 'v1.malformed' },
    ];
    for (const input of invalid) {
        assert.equal(ListSignals_Input_Schema.safeParse(input).success, false);
    }
    assert.equal(SignalListCursor_Schema.safeParse('x'.repeat(4097)).success, false);
    assert.throws(() => parseListCursor(cursor, { ...filters, setId: '00000000-0000-4000-8000-000000000045' }));
});

test('HTTP cursor allows set-only pagination, but binds that set exactly', () => {
    const cursor = makeListCursor(signal, { setId: '00000000-0000-4000-8000-000000000044' });
    assert.deepEqual(parseListCursor(cursor, { setId: '00000000-0000-4000-8000-000000000044' }), {
        ...signal,
        rank: 0,
        score: null,
    });
    assert.equal(
        ListSignals_Input_Schema.safeParse({ setId: '00000000-0000-4000-8000-000000000044', cursor }).success,
        true,
    );
    assert.equal(
        ListSignals_Input_Schema.safeParse({ setId: '00000000-0000-4000-8000-000000000099', cursor }).success,
        false,
    );
});

test('cursor binds every public catalog facet and never mixes pages from different technologies', () => {
    const selected = {
        category: 'AIE' as const,
        languages: 'typescript',
        frameworks: 'nextjs',
        tools: 'eslint',
        architectureStyles: 'microservices',
    };
    const cursor = makeListCursor(signal, selected);
    assert.deepEqual(parseListCursor(cursor, selected), { ...signal, rank: 0, score: null });
    assert.equal(ListSignals_Input_Schema.safeParse({ ...selected, cursor }).success, true);
    for (const field of ['languages', 'frameworks', 'tools', 'architectureStyles'] as const) {
        assert.equal(ListSignals_Input_Schema.safeParse({ ...selected, [field]: 'agnostic', cursor }).success, false);
    }
    assert.equal(ListSignals_Input_Schema.safeParse({ cursor }).success, false);
    assert.equal(ListSignals_Input_Schema.safeParse({}).success, true);
    assert.equal(ListSignals_Input_Schema.safeParse({ languages: 'typescript' }).success, true);
    assert.equal(ListSignals_Input_Schema.safeParse({ languages: ['typescript', 'python'] }).success, false);
});

test('numeric pages are validated without changing existing cursor semantics', () => {
    assert.equal(ListSignals_Input_Schema.safeParse({ category: 'ARC', page: '195', limit: '12' }).success, true);
    assert.equal(ListSignals_Input_Schema.safeParse({ page: 1 }).success, true);
    for (const page of ['0', '-2', '1.5', 'invalid', '10001']) {
        assert.equal(ListSignals_Input_Schema.safeParse({ page }).success, false, page);
    }
    const cursor = makeListCursor(signal, filters);
    assert.equal(ListSignals_Input_Schema.safeParse({ ...filters, cursor, page: 2 }).success, false);
    assert.equal(ListSignals_Input_Schema.safeParse({ ...filters, cursor }).success, true);
});

test('score cursors bind every metric and direction and never serialize a suppressed score', () => {
    for (const sortBy of ['weight', 'rating', 'performanceScore', 'consensusScore'] as const) {
        for (const sortOrder of ['asc', 'desc'] as const) {
            const sort = { ...filters, sortBy, sortOrder, languages: 'typescript' };
            const scored = makeListCursor({ ...signal, sortRank: 0, sortScore: -3.75 }, sort);
            assert.ok(scored.startsWith('v2.'));
            assert.deepEqual(parseListCursor(scored, sort), { ...signal, rank: 0, score: -3.75 });
            assert.equal(ListSignals_Input_Schema.safeParse({ ...sort, cursor: scored }).success, true);
            assert.equal(
                ListSignals_Input_Schema.safeParse({
                    ...sort,
                    sortOrder: sortOrder === 'asc' ? 'desc' : 'asc',
                    cursor: scored,
                }).success,
                false,
            );
            assert.equal(
                ListSignals_Input_Schema.safeParse({
                    ...sort,
                    sortBy: 'weight' === sortBy ? 'rating' : 'weight',
                    cursor: scored,
                }).success,
                false,
            );
            assert.equal(
                ListSignals_Input_Schema.safeParse({ ...sort, languages: 'python', cursor: scored }).success,
                false,
            );
            assert.equal(ListSignals_Input_Schema.safeParse({ ...sort, cursor: scored, page: 2 }).success, false);

            const suppressed = makeListCursor({ ...signal, sortRank: 1, sortScore: null }, sort);
            assert.deepEqual(parseListCursor(suppressed, sort), { ...signal, rank: 1, score: null });
            assert.equal(decodeURIComponent(suppressed).includes('"score":-3.75'), false);
            assert.throws(() => makeListCursor({ ...signal, sortRank: 0, sortScore: null }, sort));
        }
    }
});

test('unknown public sort modes and legacy cursors are rejected explicitly', () => {
    for (const input of [
        { sortBy: 'severity' },
        { sortBy: 'weight', sortOrder: 'random' },
        { sortOrder: 'desc' },
        { sortBy: ['weight', 'rating'] },
        { sortBy: 'performance_score' },
        { sortBy: 'weight', cursor: 'v1.%7B%7D' },
    ]) {
        assert.equal(ListSignals_Input_Schema.safeParse(input).success, false, JSON.stringify(input));
    }
    assert.equal(ListSignals_Input_Schema.safeParse({ sortBy: 'weight' }).success, true);
    assert.equal(ListSignals_Input_Schema.parse({ sortBy: 'weight' }).sortOrder, 'asc');
    assert.equal(ListSignals_Input_Schema.safeParse({ sortBy: 'rating', sortOrder: 'desc' }).success, true);
});

test('publication date cursors preserve the numeric position, direction and filter binding', () => {
    for (const sortOrder of ['asc', 'desc'] as const) {
        const sort = { ...filters, sortBy: 'publishedAt' as const, sortOrder };
        const sortScore = 1796980000000123;
        const cursor = makeListCursor({ ...signal, sortRank: 0, sortScore }, sort);
        assert.deepEqual(parseListCursor(cursor, sort), { ...signal, rank: 0, score: sortScore });
        assert.equal(ListSignals_Input_Schema.safeParse({ ...sort, cursor }).success, true);
        assert.equal(ListSignals_Input_Schema.safeParse({ ...sort, sortBy: 'weight', cursor }).success, false);
        assert.equal(
            ListSignals_Input_Schema.safeParse({ ...sort, sortOrder: sortOrder === 'asc' ? 'desc' : 'asc', cursor })
                .success,
            false,
        );
        assert.throws(() => makeListCursor({ ...signal, sortRank: 1, sortScore: null }, sort));
    }
});

test('public API defaults to newest publication without overriding explicit sort or weakening validation', () => {
    assert.deepEqual(defaultPublicCatalogSort, { sortBy: 'publishedAt', sortOrder: 'desc' });
    assert.deepEqual(withPublicCatalogSortDefaults({ category: 'AIE' }), {
        category: 'AIE',
        sortBy: 'publishedAt',
        sortOrder: 'desc',
    });
    assert.deepEqual(withPublicCatalogSortDefaults({ sortBy: 'weight' }), { sortBy: 'weight' });
    assert.equal(
        ListSignals_Input_Schema.safeParse(withPublicCatalogSortDefaults({ sortOrder: 'desc' })).success,
        false,
    );
});

test('multi-filter cursors bind normalized values and reject any changed selection', () => {
    const selected = {
        category: 'AIE,ARC',
        area: 'backend,frontend',
        languages: 'python,typescript',
        tools: 'eslint,prettier',
    };
    const cursor = makeListCursor(signal, selected);
    assert.deepEqual(parseListCursor(cursor, selected), { ...signal, rank: 0, score: null });
    assert.equal(ListSignals_Input_Schema.safeParse({ ...selected, cursor }).success, true);
    for (const changed of [
        { ...selected, category: 'AIE' },
        { ...selected, area: 'frontend' },
        { ...selected, languages: 'typescript' },
        { ...selected, tools: 'eslint' },
    ]) {
        assert.equal(ListSignals_Input_Schema.safeParse({ ...changed, cursor }).success, false);
    }
});
