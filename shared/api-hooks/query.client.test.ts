import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApiQueryClient } from './query.client';
import { signalQueryKeys } from './types/query.types';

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
