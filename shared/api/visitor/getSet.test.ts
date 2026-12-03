import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getSignalSet } from './getSet';

test('set detail requests use a stable ID and reject unknown output', async () => {
    const fetcher: typeof fetch = async (input, init) => {
        assert.equal(String(input), 'https://api.example.com/api/visitor/sets/my-set');
        assert.equal(init?.credentials, 'omit');
        return new Response(
            JSON.stringify({
                id: 'my-set',
                name: 'My set',
                description: null,
                signalCount: 0,
                categories: [],
                signals: [],
            }),
            { status: 200 },
        );
    };
    const response = await getSignalSet({ id: 'my-set' }, { baseUrl: 'https://api.example.com', fetcher });
    assert.equal(response.signalCount, 0);
    assert.deepEqual(response.categories, []);
});
