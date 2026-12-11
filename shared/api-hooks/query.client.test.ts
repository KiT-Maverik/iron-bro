import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dehydrate, hydrate } from '@tanstack/react-query';
import { createApiQueryClient } from './query.client';
import { signalQueryKeys } from './types/query.types';
import { publicQueryOptions } from './queries/public';
import type { ListSignals_Output } from '@iron-bro/contracts/api';

test('independent QueryClients must not share cached signal data across trees', () => {
    const first = createApiQueryClient();
    const second = createApiQueryClient();
    const key = signalQueryKeys.list('engineering-efficiency', 20, null);
    first.setQueryData(key, { signals: [{ id: 'CI-001' }], nextCursor: null });
    assert.deepEqual(first.getQueryData(key), { signals: [{ id: 'CI-001' }], nextCursor: null });
    assert.equal(second.getQueryData(key), undefined);
    first.clear();
    second.clear();
});

test('list cache includes cursor and page size; detail cache includes signal ID', () => {
    const first = signalQueryKeys.list('engineering-efficiency', 20, null);
    const nextPage = signalQueryKeys.list('engineering-efficiency', 20, 'CI-009');
    const larger = signalQueryKeys.list('engineering-efficiency', 50, null);
    assert.notDeepEqual(first, nextPage);
    assert.notDeepEqual(first, larger);
    assert.notDeepEqual(first, signalQueryKeys.list('engineering-efficiency', 20, null, 'clean-code'));
    assert.notDeepEqual(
        signalQueryKeys.list(undefined, 20, null, 'clean-code'),
        signalQueryKeys.list(undefined, 20, null, 'refactoring'),
    );

    assert.notDeepEqual(
        signalQueryKeys.list('architecture', 20, null, undefined, 'frontend'),
        signalQueryKeys.list('architecture', 20, null, undefined, 'backend'),
    );
    assert.notDeepEqual(signalQueryKeys.detail('CI-001'), signalQueryKeys.detail('CI-002'));
});

test('SSR dehydration and browser hydration preserve totalCount for the same catalog query', () => {
    const server = createApiQueryClient();
    const browser = createApiQueryClient();
    const request = { category: 'AIE' as const, limit: 12 };
    const serverKey = publicQueryOptions.signals(request).queryKey;
    const browserKey = publicQueryOptions.signals(request).queryKey;
    server.setQueryData<ListSignals_Output>(serverKey, {
        signals: [],
        nextCursor: null,
        totalCount: 31,
    });
    const dehydrated = JSON.parse(JSON.stringify(dehydrate(server))) as ReturnType<typeof dehydrate>;
    hydrate(browser, dehydrated);

    assert.deepEqual(browserKey, serverKey);
    assert.equal(browser.getQueryData<ListSignals_Output>(browserKey)?.totalCount, 31);
    server.clear();
    browser.clear();
});

test('set score sort, order, filters and page have distinct SSR-compatible query cache keys', () => {
    const server = createApiQueryClient();
    const browser = createApiQueryClient();
    const base = { limit: 4 as const, page: 2, type: 'book' as const, category: 'ARC' as const };
    const current = { ...base, sortBy: 'performanceScore' as const, sortOrder: 'asc' as const };
    const key = publicQueryOptions.sets(undefined, current).queryKey;
    const otherSort = publicQueryOptions.sets(undefined, { ...current, sortBy: 'weight' }).queryKey;
    const reverse = publicQueryOptions.sets(undefined, { ...current, sortOrder: 'desc' }).queryKey;
    const otherPage = publicQueryOptions.sets(undefined, { ...current, page: 1 }).queryKey;
    const otherFilter = publicQueryOptions.sets(undefined, { ...current, type: 'other' }).queryKey;
    assert.notDeepEqual(key, otherSort);
    assert.notDeepEqual(key, reverse);
    assert.notDeepEqual(key, otherPage);
    assert.notDeepEqual(key, otherFilter);
    assert.deepEqual(
        publicQueryOptions.sets(undefined, base).queryKey,
        publicQueryOptions.sets(undefined, {
            ...base,
            sortOrder: 'desc',
        }).queryKey,
        'direction must not fragment the alphabetical cache',
    );

    server.setQueryData(key, { sets: [], totalCount: 41 });
    hydrate(browser, JSON.parse(JSON.stringify(dehydrate(server))) as ReturnType<typeof dehydrate>);
    assert.deepEqual(browser.getQueryData(key), { sets: [], totalCount: 41 });
    assert.equal(browser.getQueryData(reverse), undefined);
    server.clear();
    browser.clear();
});

test('public query cache and SSR hydration separate score metric and direction', () => {
    const natural = publicQueryOptions.signals({ category: 'ARC', page: 2, limit: 8 }).queryKey;
    const weightAsc = publicQueryOptions.signals({ category: 'ARC', page: 2, limit: 8, sortBy: 'weight' }).queryKey;
    const weightDesc = publicQueryOptions.signals({
        category: 'ARC',
        page: 2,
        limit: 8,
        sortBy: 'weight',
        sortOrder: 'desc',
    }).queryKey;
    const ratingAsc = publicQueryOptions.signals({ category: 'ARC', page: 2, limit: 8, sortBy: 'rating' }).queryKey;
    assert.notDeepEqual(natural, weightAsc);
    assert.notDeepEqual(weightAsc, weightDesc);
    assert.notDeepEqual(weightAsc, ratingAsc);
    assert.deepEqual(
        weightAsc,
        publicQueryOptions.signals({ category: 'ARC', page: 2, limit: 8, sortBy: 'weight', sortOrder: 'asc' }).queryKey,
    );
    const server = createApiQueryClient();
    const browser = createApiQueryClient();
    server.setQueryData<ListSignals_Output>(weightDesc, { signals: [], nextCursor: null, totalCount: 13 });
    hydrate(browser, JSON.parse(JSON.stringify(dehydrate(server))) as ReturnType<typeof dehydrate>);
    assert.equal(browser.getQueryData<ListSignals_Output>(weightDesc)?.totalCount, 13);
    assert.equal(browser.getQueryData(natural), undefined);
    server.clear();
    browser.clear();
});

test('multi-select cache keys normalize order and differentiate every selected facet', () => {
    const signals = { category: 'ARC,AIE', languages: 'typescript,python', tools: 'eslint,prettier', page: 2 };
    const key = publicQueryOptions.signals(signals).queryKey;
    assert.deepEqual(
        key,
        publicQueryOptions.signals({
            ...signals,
            category: 'AIE,ARC',
            languages: 'python,typescript',
            tools: 'prettier,eslint',
        }).queryKey,
    );
    assert.notDeepEqual(key, publicQueryOptions.signals({ ...signals, languages: 'typescript' }).queryKey);
    assert.notDeepEqual(key, publicQueryOptions.signals({ ...signals, tools: 'eslint' }).queryKey);

    const sets = { category: 'ARC,AIE', languages: 'typescript,python', agentEnvironments: 'cursor,claude-code' };
    const setKey = publicQueryOptions.sets(undefined, sets).queryKey;
    assert.deepEqual(
        setKey,
        publicQueryOptions.sets(undefined, {
            ...sets,
            category: 'AIE,ARC',
            languages: 'python,typescript',
            agentEnvironments: 'claude-code,cursor',
        }).queryKey,
    );
    assert.notDeepEqual(setKey, publicQueryOptions.sets(undefined, { ...sets, category: 'AIE' }).queryKey);
    assert.notDeepEqual(setKey, publicQueryOptions.sets(undefined, { ...sets, agentEnvironments: 'cursor' }).queryKey);
});
