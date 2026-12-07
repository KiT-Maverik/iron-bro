import assert from 'node:assert/strict';
import { after, afterEach, before, test } from 'node:test';

import { setupServer } from 'msw/node';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGetSignal } from '@iron-bro/api-hooks/endpoints/visitor/signals';
import { useGetSignalSet } from '@iron-bro/api-hooks/endpoints/visitor';
import { publicQueryOptions } from '@iron-bro/api-hooks/query-options';

import {
    getSignal,
    getSignalSet,
    listSignals,
    listSignalSets,
    listReporters,
    getReporter,
    PublicApiError,
} from '@iron-bro/api';
import {
    GetSignal_Output_Schema,
    PublicSignal_Schema,
    VisitorListSignals_Output_Schema,
    ListSignals_Input_Schema,
    makeListCursor,
} from '@iron-bro/contracts/api';

import { mockSignals } from './fixtures';
import { signalHandlers } from './handlers';

const apiOrigin = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
const options = { baseUrl: apiOrigin };
const server = setupServer(...signalHandlers);

before(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
after(() => server.close());

test('fixtures conform to the exact public detail contract', () => {
    assert.ok(mockSignals.length >= 13);
    assert.equal(new Set(mockSignals.map((signal) => signal.id)).size, mockSignals.length);
    for (const signal of mockSignals) assert.deepEqual(PublicSignal_Schema.parse(signal), signal);
    assert.ok(mockSignals.some((item) => item.category === 'SEC'));
    assert.ok(mockSignals.every((item) => item.code.startsWith(item.category + '-')));
    assert.ok(mockSignals.some((item) => item.category === 'ARC'));
    assert.equal(new Set(mockSignals.map((item) => item.code)).size, mockSignals.length);
});

test('catalog filters by category and paginates with the backend cursor contract', async () => {
    const ordered = mockSignals
        .filter((item) => item.category === 'ARC')
        .sort((a, b) => a.index - b.index)
        .map((signal) => signal.id);
    assert.ok(ordered.length > 8);

    const first = await listSignals({ category: 'ARC', limit: 8 }, options);
    VisitorListSignals_Output_Schema.parse(first);
    assert.deepEqual(
        first.signals.map((item) => item.id),
        ordered.slice(0, 8),
    );
    assert.equal(
        first.nextCursor,
        makeListCursor(
            mockSignals.find((item) => item.id === ordered[7])!,
            { category: 'ARC' },
        ),
    );
    assert.equal(Object.hasOwn(first.signals[0], 'detection'), false);
    assert.ok(first.signals.every((signal) => signal.performance === null));

    assert.equal(first.totalCount, ordered.length);
    const second = await listSignals({ category: 'ARC', limit: 8, cursor: first.nextCursor! }, options);
    assert.deepEqual(
        second.signals.map((item) => item.id),
        ordered.slice(8),
    );
    assert.equal(second.nextCursor, null);
    assert.equal(second.totalCount, first.totalCount);
});

test('development mocks paginate weight DESC without fabricating scores', async () => {
    const expected = mockSignals
        .filter((item) => item.category === 'ARC')
        .sort((a, b) => a.index - b.index)
        .map((item) => item.id);
    const filters = {
        category: 'ARC' as const,
        limit: 8 as const,
        sortBy: 'weight' as const,
        sortOrder: 'desc' as const,
    };

    const first = await listSignals(filters, options);
    assert.ok(first.nextCursor);
    const second = await listSignals({ ...filters, cursor: first.nextCursor! }, options);
    assert.deepEqual(
        [...first.signals, ...second.signals].map((item) => item.id),
        expected,
    );
    assert.equal(second.nextCursor, null);
});

test('full signal details work without starting Express or PostgreSQL', async () => {
    const sample = mockSignals.find((item) => item.category === 'SEC')!;
    const signal = await getSignal({ id: sample.id }, options);
    assert.equal(signal.id, sample.id);
    assert.ok(signal.detection);
    assert.ok(signal.exceptions);
    assert.equal(signal.category, 'SEC');
    assert.equal(signal.slug, sample.slug);
    assert.equal((await getSignal({ id: sample.slug }, options)).id, sample.id);
    GetSignal_Output_Schema.parse(signal);
    assert.equal(signal.statistics, null);
});

test('invalid categories and missing signals return the same API errors', async () => {
    const invalid = await fetch(new URL('/api/visitor/signals?category=not-valid', apiOrigin));
    assert.equal(invalid.status, 400);
    assert.equal((await invalid.json()).code, 'INVALID_ARGUMENTS');

    const duplicate = await fetch(new URL('/api/visitor/signals?category=SEC&category=ARC', apiOrigin));
    assert.equal(duplicate.status, 400);

    await assert.rejects(
        getSignal({ id: '00000000-0000-4000-8000-000000000099' }, options),
        (error: unknown) =>
            error instanceof PublicApiError && error.status === 404 && error.code === 'SIGNAL_NOT_FOUND',
    );
});

test('dev Hall of Fame mocks do not fabricate names or attribution', async () => {
    const list = await listReporters({}, options);
    assert.deepEqual(list, { reporters: [], total: 0, hasMore: false });
    await assert.rejects(
        getReporter({ id: '11111111-1111-4111-8111-111111111111' }, options),
        (error: unknown) =>
            error instanceof PublicApiError && error.status === 404 && error.code === 'REPORTER_NOT_FOUND',
    );
});

test('curated sets list identities and descriptions, and set filtering spans categories', async () => {
    const response = await listSignalSets(options);
    assert.equal(response.sets[0]?.id, '00000000-0000-4000-8000-000000000044');
    assert.equal(response.totalCount, 1);
    assert.equal(response.sets[0]?.signalCount, 2);
    assert.ok(response.sets[0]?.areas.length);
    assert.ok(response.sets[0]?.categories.length);
    assert.ok(response.sets[0]?.languages.length);
    const emptyPage = await listSignalSets(options, { limit: 4, page: 2 });
    assert.deepEqual(emptyPage.sets, []);
    assert.equal(emptyPage.totalCount, 1);
    const duplicate = await fetch(new URL('/api/visitor/sets?page=1&page=2', apiOrigin));
    assert.equal(duplicate.status, 400);
    const page = await listSignals({ setId: '00000000-0000-4000-8000-000000000044' }, options);
    assert.equal(page.signals.length, 2);
    const category = page.signals[0].category;
    const intersection = await listSignals({ setId: '00000000-0000-4000-8000-000000000044', category }, options);
    assert.ok(intersection.signals.every((item) => item.category === category));
    assert.ok(intersection.signals.every((item) => page.signals.some((signal) => signal.id === item.id)));
    const missing = await listSignals({ setId: '00000000-0000-4000-8000-000000000099' }, options);
    assert.deepEqual(missing.signals, []);
});

test('catalog supports independent area filters and category/area intersections', async () => {
    const categories = ListSignals_Input_Schema.shape.category.unwrap().options;
    const expected = mockSignals
        .filter((item) => item.areas.includes('types'))
        .sort((a, b) => categories.indexOf(a.category) - categories.indexOf(b.category) || a.index - b.index);
    const area = await listSignals({ area: 'types', limit: 24 }, options);
    assert.deepEqual(
        area.signals.map((item) => item.id),
        expected.map((item) => item.id),
    );
    const combined = await listSignals({ category: 'CRS', area: 'types', limit: 24 }, options);
    assert.ok(combined.signals.every((item) => item.category === 'CRS' && item.areas.includes('types')));
    assert.ok(combined.signals.length > 0);
});

test('public catalog filters technology without treating missing applicability as agnostic', async () => {
    const all = await listSignals({ category: 'ARC', limit: 24 }, options);
    const typescript = await listSignals({ category: 'ARC', languages: 'typescript', limit: 24 }, options);
    assert.deepEqual(
        typescript.signals.map((signal) => signal.id),
        all.signals
            .filter((signal) => signal.languages.includes('typescript') || signal.languages.includes('agnostic'))
            .map((signal) => signal.id),
    );
    const agnostic = await listSignals({ category: 'ARC', languages: 'agnostic', limit: 24 }, options);
    assert.ok(agnostic.signals.every((signal) => signal.languages.includes('agnostic')));
    const react = await listSignals({ category: 'ARC', frameworks: 'react', limit: 24 }, options);
    assert.ok(
        react.signals.every((signal) => signal.frameworks.includes('react') || signal.frameworks.includes('agnostic')),
    );
    assert.ok(all.signals.length >= typescript.signals.length);
    const allCategories = await listSignals({ limit: 24 }, options);
    assert.ok(allCategories.signals.length >= all.signals.length);
});

test('totalCount is the filtered total, independent of cursor and page size', async () => {
    const category = 'ARC';
    const all = await listSignals({ category, limit: 24 }, options);
    for (const limit of [4, 8, 12, 24]) {
        const first = await listSignals({ category, limit }, options);
        assert.equal(first.totalCount, all.signals.length);
        assert.equal(first.signals.length, Math.min(limit, first.totalCount));
        if (first.nextCursor) {
            const second = await listSignals({ category, limit, cursor: first.nextCursor }, options);
            assert.equal(second.totalCount, first.totalCount);
        }
    }
    const unmatched = await listSignals({ category: 'ARC', languages: 'nonexistent-language', limit: 4 }, options);
    assert.equal(unmatched.totalCount, 0);
    assert.deepEqual(unmatched.signals, []);
    assert.equal(unmatched.nextCursor, null);
});

test('numeric pagination supports random page access without prior cursor requests', async () => {
    const category = 'ARC';
    const full = await listSignals({ category, limit: 24 }, options);
    const pageSize = 4;
    const third = await listSignals({ category, limit: pageSize, page: 3 }, options);
    assert.deepEqual(
        third.signals.map((item) => item.id),
        full.signals.slice(8, 12).map((item) => item.id),
    );
    assert.equal(third.totalCount, full.totalCount);
    const lastPage = Math.ceil(full.signals.length / pageSize);
    const last = await listSignals({ category, limit: pageSize, page: lastPage }, options);
    assert.deepEqual(
        last.signals.map((item) => item.id),
        full.signals.slice((lastPage - 1) * pageSize).map((item) => item.id),
    );
    assert.equal(last.nextCursor, null);
    const beyond = await listSignals({ category, limit: pageSize, page: lastPage + 1 }, options);
    assert.deepEqual(beyond.signals, []);
    assert.equal(beyond.totalCount, full.totalCount);
});

test('nullable API statistics remain null in Signal, Signal Set and Book shared data hooks', async () => {
    const sample = mockSignals.find((item) => item.category === 'SEC')!;
    const signal = await getSignal({ id: sample.id }, options);
    const set = await getSignalSet({ id: '00000000-0000-4000-8000-000000000044' }, options);
    assert.equal(signal.statistics, null);
    assert.equal(set.statistics, null);

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const signalKey = publicQueryOptions.signal(sample.id).queryKey;
    const setKey = publicQueryOptions.set(set.id).queryKey;
    client.setQueryData(signalKey, signal);
    client.setQueryData(setKey, set);

    let result: { signal: unknown; set: unknown } | undefined;
    function HookProbe() {
        const { signal: detail } = useGetSignal(sample.id);
        const { set: setDetail } = useGetSignalSet(set.id);
        result = { signal: detail?.statistics, set: setDetail?.statistics };
        return createElement(
            'output',
            null,
            detail?.statistics === null && setDetail?.statistics === null
                ? 'Statistics unavailable'
                : 'Invalid statistics',
        );
    }

    try {
        const markup = renderToStaticMarkup(createElement(QueryClientProvider, { client }, createElement(HookProbe)));
        assert.match(markup, /Statistics unavailable/);
        assert.deepEqual(result, { signal: null, set: null });
        // BookDetail reads the same set hook; these values must stay null for that view too.
        assert.equal(client.getQueryData<typeof set>(setKey)?.statistics, null);
        assert.equal(client.getQueryData<typeof signal>(signalKey)?.statistics, null);
    } finally {
        client.clear();
    }
});

test('development set directory accepts score sorts without revealing synthetic scores', async () => {
    for (const sortBy of ['weight', 'rating', 'performanceScore'] as const) {
        for (const sortOrder of ['asc', 'desc'] as const) {
            const page = await listSignalSets(options, { sortBy, sortOrder, limit: 4, page: 1 });
            assert.equal(page.totalCount, 1);
            assert.equal(page.sets[0]?.name, 'Cross-category (development sample)');
            assert.equal(Object.hasOwn(page.sets[0]!, 'weight'), false);
            assert.equal(Object.hasOwn(page.sets[0]!, 'rating'), false);
            assert.equal(Object.hasOwn(page.sets[0]!, 'performanceScore'), false);
        }
    }
});
