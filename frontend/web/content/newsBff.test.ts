import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { handleAccountRead, handleNewsSeen, type AccountBackend } from '../app/api/account/_lib/handler';

const origin = 'https://ironbro.dev';
const ownerCookie = '__Host-ironbro_meatbag_session';
const owner = 'ibh_' + 'a'.repeat(43);
const deps = (backend: AccountBackend) => ({ ownerCookie, backend });
const context = (resource: string) => ({ params: Promise.resolve({ resource }) });
const never: AccountBackend = async () => {
    throw new Error('unexpected backend call');
};
const item = { id: 8, category: 'updates', title: 'Update', description: 'Short news', createdAt: '2026-12-11T12:00:00.000Z' };
const read = (resource: string, suffix = '', cookie = ownerCookie + '=' + owner) =>
    new NextRequest(origin + '/api/account/' + resource + suffix, { headers: { cookie } });
const seen = (value: string, headers: Record<string, string> = {}) =>
    new NextRequest(origin + '/api/account/news/seen', {
        method: 'POST',
        headers: {
            origin,
            cookie: ownerCookie + '=' + owner,
            'content-type': 'application/x-www-form-urlencoded',
            ...headers,
        },
        body: new URLSearchParams({ lastSeenNewsId: value }),
    });

test('human news BFF rejects anonymous/agent-only and malformed cursor without reaching backend', async () => {
    assert.equal((await handleAccountRead(read('news', '', ''), context('news'), deps(never))).status, 401);
    for (const suffix of ['?cursor=abc', '?cursor=-4', '?cursor=1%5C%5Cd', '?foo=bar', '?cursor=9007199254740993', '?view=other', '?cursor=5', '?view=new&page=2', '?page=0', '?page=-1', '?page=100001', '?page=foo', '?cursor=5&view=archive', '?q=%27%20OR%201%3D1%20--', '?q=%25', '?q=%F0%9F%A4%96', '?sort=random', '?category=admin']) {
        assert.equal((await handleAccountRead(read('news', suffix), context('news'), deps(never))).status, 400);
    }
    assert.equal(
        (await handleAccountRead(read('news-status', '?view=new'), context('news-status'), deps(never))).status,
        400,
    );
});
test('human news BFF forwards only scoped requests and validates output', async () => {
    const calls: string[] = [];
    const backend: AccountBackend = async (path, _body, token) => {
        assert.equal(token, owner);
        calls.push(path);
        return Response.json(
            path.endsWith('news-status') ? { hasUnread: true } : { news: [item], nextCursor: null, latestNewsId: 8, totalCount: 1, page: 1 },
        );
    };
    const latest = await handleAccountRead(read('news'), context('news'), deps(backend));
    assert.equal(latest.status, 200);
    assert.equal(latest.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual((await latest.json()).news, [item]);
    assert.equal((await handleAccountRead(read('news', '?page=2'), context('news'), deps(backend))).status, 200);
    assert.equal((await handleAccountRead(read('news', '?view=new&cursor=8'), context('news'), deps(backend))).status, 200);
    assert.equal((await handleAccountRead(read('news', '?view=archive&category=mcp&q=Updates&sort=asc&page=2'), context('news'), deps(backend))).status, 200);
    assert.equal((await handleAccountRead(read('news-status'), context('news-status'), deps(backend))).status, 200);
    assert.deepEqual(calls, ['/api/web/owner/news', '/api/web/owner/news?page=2', '/api/web/owner/news?view=new&cursor=8', '/api/web/owner/news?view=archive&category=mcp&q=Updates&sort=asc&page=2', '/api/web/owner/news-status']);
});
test('human acknowledgement requires same Origin and monotonically bounded numeric input', async () => {
    assert.equal((await handleNewsSeen(seen('8', { origin: 'https://evil.example' }), deps(never))).status, 403);
    assert.equal((await handleNewsSeen(seen('8', { cookie: '' }), deps(never))).status, 401);
    for (const value of ['-1', '1.2', 'foo', '9007199254740993']) {
        assert.equal((await handleNewsSeen(seen(value), deps(never))).status, 400);
    }
    const backend: AccountBackend = async (path, body, token) => {
        assert.equal(path, '/api/web/owner/news/seen');
        assert.deepEqual(body, { lastSeenNewsId: 8 });
        assert.equal(token, owner);
        return Response.json({ lastSeenNewsId: 8 });
    };
    const response = await handleNewsSeen(seen('8'), deps(backend));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { lastSeenNewsId: 8 });
});
