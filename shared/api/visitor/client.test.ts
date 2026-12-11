import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { publicGet, PublicApiError } from './client';

test('public GET uses no credentials and validates response', async () => {
    let requested = false;
    const fake: typeof fetch = async (url, init) => {
        requested = true;
        assert.equal(String(url), 'https://api.example.com/api/visitor/signals?category=ci');
        assert.equal(init?.method, 'GET');
        assert.equal(init?.credentials, 'omit');
        assert.equal(init?.headers && 'authorization' in (init.headers as object), false);
        return new Response(JSON.stringify({ items: 2 }), { status: 200 });
    };
    const result = await publicGet('/api/visitor/signals?category=ci', z.object({ items: z.number() }), {
        baseUrl: 'https://api.example.com',
        fetcher: fake,
    });
    assert.equal(requested, true);
    assert.deepEqual(result, { items: 2 });
});

test('404 is preserved as typed error', async () => {
    const fake: typeof fetch = async () =>
        new Response(
            JSON.stringify({
                code: 'SIGNAL_NOT_FOUND',
                message: 'Signal not found',
            }),
            { status: 404 },
        );
    await assert.rejects(
        publicGet('/api/visitor/signals/CI-404', z.object({ id: z.string() }), {
            baseUrl: 'https://api.example.com',
            fetcher: fake,
        }),
        (error: unknown) =>
            error instanceof PublicApiError && error.status === 404 && error.code === 'SIGNAL_NOT_FOUND',
    );
});
