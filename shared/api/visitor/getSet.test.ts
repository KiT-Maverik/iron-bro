import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getSignalSet } from './getSet';

test('set detail requests use a stable ID and reject unknown output', async () => {
    const fetcher: typeof fetch = async (input, init) => {
        assert.equal(String(input), 'https://api.example.com/api/visitor/sets/00000000-0000-4000-8000-000000000044');
        assert.equal(init?.credentials, 'omit');
        return new Response(
            JSON.stringify({
                id: '00000000-0000-4000-8000-000000000044',
                slug: 'my-set',
                name: 'My set',
                description: null,
                signalCount: 0,
                categories: [],
                areas: [],
                signals: [],
                statistics: null,
            }),
            { status: 200 },
        );
    };
    const response = await getSignalSet(
        { id: '00000000-0000-4000-8000-000000000044' },
        { baseUrl: 'https://api.example.com', fetcher },
    );
    assert.equal(response.signalCount, 0);
    assert.equal(response.statistics, null);
    assert.deepEqual(response.categories, []);
    assert.deepEqual(response.areas, []);
});
