import assert from 'node:assert/strict';
import { test } from 'node:test';
import { listReporters } from './listReporters';
import { getReporter } from './getReporter';
import { PublicApiError } from '../client';

const id = '11111111-1111-4111-8111-111111111111';
const baseUrl = 'https://api.example.test';

test('ranked list uses the canonical public endpoint and never sends credentials', async () => {
    const fetcher: typeof fetch = async (input, init) => {
        const url = new URL(String(input));
        assert.equal(url.pathname, '/api/visitor/reporters');
        assert.equal(url.searchParams.get('limit'), '20');
        assert.equal(url.searchParams.get('offset'), '0');
        assert.equal(init?.credentials, 'omit');
        return Response.json({ reporters: [], total: 0, hasMore: false });
    };
    assert.deepEqual(await listReporters({}, { baseUrl, fetcher }), { reporters: [], total: 0, hasMore: false });
});

test('public profile uses opaque public ID and bounded signal pagination', async () => {
    const fetcher: typeof fetch = async (input, init) => {
        const url = new URL(String(input));
        assert.equal(url.pathname, `/api/visitor/reporters/${id}`);
        assert.equal(url.searchParams.get('limit'), '10');
        assert.equal(url.searchParams.get('offset'), '20');
        assert.equal(init?.credentials, 'omit');
        return Response.json({ code: 'REPORTER_NOT_FOUND' }, { status: 404 });
    };
    await assert.rejects(
        getReporter({ id, limit: 10, offset: 20 }, { baseUrl, fetcher }),
        (err: unknown) => err instanceof PublicApiError && err.status === 404,
    );
});
