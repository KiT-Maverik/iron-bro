import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { buildXClaimPost, fetchXPost, matchesXClaimPost, parseXPostUrl } from './xPostVerification.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

const oldHandle = process.env.IRON_BRO_X_ACCOUNT_HANDLE;
const oldBearer = process.env.IRON_BRO_X_BEARER_TOKEN;
after(() => {
    if (oldHandle === undefined) delete process.env.IRON_BRO_X_ACCOUNT_HANDLE;
    else process.env.IRON_BRO_X_ACCOUNT_HANDLE = oldHandle;
    if (oldBearer === undefined) delete process.env.IRON_BRO_X_BEARER_TOKEN;
    else process.env.IRON_BRO_X_BEARER_TOKEN = oldBearer;
});

test('X post URLs accept only canonical HTTPS X/Twitter post links (no SSRF)', () => {
    const id = '1234567890123456789';
    assert.equal(parseXPostUrl('https://x.com/coding_bro/status/' + id + '?s=20'), id);
    assert.equal(parseXPostUrl('https://twitter.com/CodingBro/status/' + id), id);
    for (const input of [
        'http://x.com/coding_bro/status/' + id,
        'https://x.com.evil.example/coding_bro/status/' + id,
        'https://x.com:8443/coding_bro/status/' + id,
        'https://user:pass@x.com/coding_bro/status/' + id,
        'https://127.0.0.1/coding_bro/status/' + id,
        'https://x.com/coding_bro/status/NOT_A_POST',
        'https://x.com/coding_bro/likes/' + id,
    ]) {
        assert.throws(
            () => parseXPostUrl(input),
            (err: unknown) => err instanceof McpHttpError && err.code === 'INVALID_X_URL',
        );
    }
});

test('fixed X claim copy contains configured @mention, site and unguessable code', () => {
    process.env.IRON_BRO_X_ACCOUNT_HANDLE = 'IronBroAI';
    const challenge = 'IB-1234567890ABCDEF';
    const post = buildXClaimPost(challenge);
    assert.match(post, /My AI coding agent is officially an Iron Bro/);
    assert.match(post, /Less AI slop. Better code/);
    assert.match(post, /@IronBroAI/);
    assert.match(post, /https:\/\/ironbro\.dev/);
    assert.match(post, /IB-1234567890ABCDEF/);
    assert.ok(post.length < 280);
});

test('one official X lookup parses the original author/date and expanded site URL', async () => {
    process.env.IRON_BRO_X_ACCOUNT_HANDLE = 'IronBroAI';
    process.env.IRON_BRO_X_BEARER_TOKEN = 'test-only-token';
    const id = '1234567890123456789';
    const code = 'IB-1234567890ABCDEF';
    const body = buildXClaimPost(code).replace('https://ironbro.dev', 'https://t.co/abcdef');
    let calls = 0;
    const fakeFetch: typeof fetch = async (input, init) => {
        calls += 1;
        assert.equal(new URL(String(input)).host, 'api.x.com');
        assert.equal(init?.headers && (init.headers as Record<string, string>).authorization, 'Bearer test-only-token');
        return new Response(
            JSON.stringify({
                data: {
                    id,
                    text: body,
                    author_id: '555555555',
                    created_at: '2026-12-08T18:00:00.000Z',
                    entities: { urls: [{ expanded_url: 'https://ironbro.dev/' }] },
                },
            }),
            { status: 200 },
        );
    };
    const post = await fetchXPost(id, fakeFetch);
    assert.equal(calls, 1);
    assert.equal(post.authorId, '555555555');
    assert.ok(matchesXClaimPost(post, code));
    assert.equal(matchesXClaimPost(post, 'IB-OTHER-CODE'), false);
    assert.equal(matchesXClaimPost({ ...post, text: body.replace('@IronBroAI', '') }, code), false);
    assert.equal(matchesXClaimPost({ ...post, expandedUrls: [] }, code), false);
});

test('provider outage and private/unavailable posts fail closed', async () => {
    process.env.IRON_BRO_X_BEARER_TOKEN = 'test-only-token';
    const id = '1234567890123456789';
    await assert.rejects(
        fetchXPost(id, async () => new Response('{}', { status: 429 })),
        (err: unknown) => err instanceof McpHttpError && err.status === 503,
    );
    await assert.rejects(
        fetchXPost(id, async () => new Response('{}', { status: 404 })),
        (err: unknown) => err instanceof McpHttpError && err.status === 422,
    );
    await assert.rejects(
        fetchXPost(id, async () => new Response('{}', { status: 403 })),
        (err: unknown) => err instanceof McpHttpError && err.status === 503,
    );
    delete process.env.IRON_BRO_X_BEARER_TOKEN;
    await assert.rejects(
        fetchXPost(id),
        (err: unknown) => err instanceof McpHttpError && err.code === 'SERVICE_NOT_CONFIGURED',
    );
});

test('exact X claim text rejects mention spoofing, partial text and malicious URL expansions', () => {
    process.env.IRON_BRO_X_ACCOUNT_HANDLE = 'IronBroAI';
    const challenge = 'IB-1234567890ABCDEF';
    const canonical = buildXClaimPost(challenge);
    const base = {
        id: '1234567890123456789',
        text: canonical,
        authorId: '12345',
        createdAt: new Date(),
        expandedUrls: [] as string[],
    };
    assert.ok(matchesXClaimPost(base, challenge));
    for (const text of [
        canonical.replace('@IronBroAI', '@IronBroAI_fake'),
        canonical.replace('Less AI slop. Better code.', 'Better code.'),
        canonical + '\nExtra text',
        canonical.replace('Claim code: ' + challenge, 'Claim code: ' + challenge + 'x'),
        canonical.replace('https://ironbro.dev', 'https://ironbro.dev.evil.test'),
        canonical.replace('My AI coding agent', 'An AI coding agent'),
    ]) {
        assert.equal(matchesXClaimPost({ ...base, text }, challenge), false);
    }
    const shortened = canonical.replace('https://ironbro.dev', 'https://t.co/ABC12');
    assert.equal(matchesXClaimPost({ ...base, text: shortened, expandedUrls: [] }, challenge), false);
    assert.equal(
        matchesXClaimPost(
            {
                ...base,
                text: shortened,
                expandedUrls: ['https://ironbro.dev.evil.test/'],
            },
            challenge,
        ),
        false,
    );
    assert.ok(
        matchesXClaimPost(
            {
                ...base,
                text: shortened,
                expandedUrls: ['https://ironbro.dev/'],
            },
            challenge,
        ),
    );
    assert.equal(
        matchesXClaimPost(
            {
                ...base,
                text: shortened,
                expandedUrls: ['http://ironbro.dev/'],
            },
            challenge,
        ),
        false,
    );
});

test('direct post-ID lookup rejects unsupported IDs before network access', async () => {
    process.env.IRON_BRO_X_BEARER_TOKEN = 'test-only-token';
    let calls = 0;
    await assert.rejects(
        fetchXPost('https://x.com/a/status/1234567890123456789', async () => {
            calls++;
            return new Response('{}');
        }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_X_POST_ID',
    );
    assert.equal(calls, 0);
});
