import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { handleAccountMutation, handleAccountRead, type AccountBackend } from '../app/api/account/_lib/handler';

const origin = 'https://ironbro.dev';
const ownerCookie = '__Host-ironbro_meatbag_session';
const owner = 'ibh_' + 'a'.repeat(43);
const agent = 'ibagent_' + 'b'.repeat(43);
const ironbroId = '11111111-1111-4111-8111-111111111111';
const credentialId = '22222222-2222-4222-8222-222222222222';
const idempotencyKey = '33333333-3333-4333-8333-333333333333';
const apiKey = 'ibak_' + 'K'.repeat(43);
const context = (action: string) => ({ params: Promise.resolve({ action }) });
const resourceContext = (resource: string) => ({ params: Promise.resolve({ resource }) });
const deps = (backend: AccountBackend) => ({ ownerCookie, backend });
const params = { ironbroId, idempotencyKey, credentialId };
const namedParams = { ironbroId, idempotencyKey, label: 'Claude Code' };
const keyData = { credentialId, apiKey };
function mutation(
    action: string,
    body: Record<string, string> = params,
    headers: Record<string, string> = {},
): NextRequest {
    return new NextRequest(origin + '/api/account/keys/' + action, {
        method: 'POST',
        headers: {
            origin,
            cookie: ownerCookie + '=' + owner,
            'content-type': 'application/x-www-form-urlencoded',
            'sec-fetch-site': 'same-origin',
            ...headers,
        },
        body: new URLSearchParams(body),
    });
}
function read(resource: string, query = '', headers: Record<string, string> = {}) {
    return new NextRequest(origin + '/api/account/' + resource + query, {
        headers: { cookie: ownerCookie + '=' + owner, ...headers },
    });
}
const never = async (): Promise<Response> => {
    throw new Error('Backend must not be called');
};

test('actual Next BFF rejects agent-only, anonymous and wrong Origin before any upstream call', async () => {
    for (const cookies of ['', 'ironbro_agent_session=' + agent, 'authorization=' + agent]) {
        const result = await handleAccountMutation(
            mutation('generate', namedParams, { cookie: cookies }),
            context('generate'),
            deps(never),
        );
        assert.equal(result.status, 401);
        assert.match(result.headers.get('cache-control') ?? '', /private, no-store/);
    }
    const ownerless = await handleAccountRead(
        read('keys', '', { cookie: 'ironbro_agent_session=' + agent }),
        resourceContext('keys'),
        deps(never),
    );
    assert.equal(ownerless.status, 401);
    const rejectedHeaders: Record<string, string>[] = [
        { origin: 'https://attacker.example' },
        { origin: '' },
        { origin: 'https://ironbro.dev.evil.example' },
        { 'sec-fetch-site': 'cross-site' },
        { 'sec-fetch-site': 'same-site' },
    ];
    for (const headers of rejectedHeaders) {
        const response = await handleAccountMutation(
            mutation('generate', namedParams, headers),
            context('generate'),
            deps(never),
        );
        assert.equal(response.status, 403);
        assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    }
});

test('actual Next BFF enforces bounded form, type, strict UUIDs and no duplicate form keys', async () => {
    const oversized = mutation('generate', { ironbroId, idempotencyKey, extra: 'x'.repeat(9000) });
    assert.equal((await handleAccountMutation(oversized, context('generate'), deps(never))).status, 413);
    const badType = mutation('generate', namedParams, { 'content-type': 'text/plain' });
    assert.equal((await handleAccountMutation(badType, context('generate'), deps(never))).status, 415);
    const invalidBodies: Record<string, string>[] = [
        { ironbroId, idempotencyKey: 'bad' },
        { ironbroId, idempotencyKey, unexpected: 'foo' },
        { ironbroId },
    ];
    for (const values of invalidBodies) {
        assert.equal(
            (await handleAccountMutation(mutation('generate', values), context('generate'), deps(never))).status,
            400,
        );
    }
    const duplicateBody = new NextRequest(origin + '/api/account/keys/generate', {
        method: 'POST',
        headers: { origin, cookie: ownerCookie + '=' + owner, 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams([
            ['ironbroId', ironbroId],
            ['idempotencyKey', idempotencyKey],
            ['idempotencyKey', idempotencyKey],
        ]),
    });
    assert.equal((await handleAccountMutation(duplicateBody, context('generate'), deps(never))).status, 400);
    assert.equal((await handleAccountMutation(mutation('other'), context('other'), deps(never))).status, 404);
});

test('BFF rejects malformed key names before calling the backend', async () => {
    for (const action of ['generate', 'rename']) {
        for (const label of ['  ', 'First\\nSecond', 'x'.repeat(81)]) {
            const input =
                action === 'generate'
                    ? { ironbroId, idempotencyKey, label }
                    : { ironbroId, credentialId, label };
            const result = await handleAccountMutation(
                mutation(action, input),
                context(action),
                deps(never),
            );
            assert.equal(result.status, 400, 'Untrusted credential label must not reach backend');
        }
    }
});

test('BFF produces no-store secret delivery only on generate/rotate and strips backend extra fields', async () => {
    const calls: Array<{ path: string; body: unknown; bearer: string | undefined }> = [];
    const backend: AccountBackend = async (path, body, bearer) => {
        calls.push({ path, body, bearer });
        if (path.endsWith('/revoke')) return Response.json({ revoked: true, apiKey });
        if (path.endsWith('/ack')) return Response.json({ acknowledged: true, apiKey });
        return Response.json({ ...keyData, unexpected: 'server-only' });
    };
    for (const action of ['generate', 'rotate', 'revoke', 'ack']) {
        const input =
            action === 'generate' ? namedParams : action === 'ack' ? { credentialId, idempotencyKey } : params;
        const result = await handleAccountMutation(
            mutation(action, input as Record<string, string>),
            context(action),
            deps(backend),
        );
        assert.equal(result.status, 200);
        assert.equal(result.headers.get('cache-control'), 'private, no-store');
        assert.equal(result.headers.get('set-cookie'), null);
        assert.equal(result.headers.get('referrer-policy'), 'no-referrer');
        assert.equal(result.headers.get('vary'), 'Cookie');
        const json = await result.json();
        if (action === 'generate' || action === 'rotate') assert.deepEqual(json, keyData);
        else assert.equal(JSON.stringify(json).includes(apiKey), false);
        assert.equal(JSON.stringify(json).includes('server-only'), false);
    }
    assert.equal(calls.length, 4);
    for (const call of calls) {
        assert.equal(call.bearer, owner);
        assert.deepEqual(
            call.body,
            call.path.endsWith('/generate')
                ? namedParams
                : call.path.endsWith('/ack')
                  ? { credentialId, idempotencyKey }
                  : params,
        );
        assert.match(call.path, /^\/api\/web\/owner\/keys\//);
    }
});

test('backend error codes and transport failures never echo key, digest or owner token', async () => {
    for (const status of [401, 403, 404, 409, 503]) {
        const response = await handleAccountMutation(
            mutation('rotate'),
            context('rotate'),
            deps(async () => Response.json({ apiKey, token: owner, keyHash: 'h'.repeat(64) }, { status })),
        );
        assert.equal(response.status, status);
        const serialized = await response.text();
        for (const unsafe of [apiKey, owner, 'h'.repeat(64)]) assert.ok(!serialized.includes(unsafe));
        assert.equal(response.headers.get('cache-control'), 'private, no-store');
    }
    const disconnected = await handleAccountMutation(
        mutation('generate', namedParams),
        context('generate'),
        deps(async () => {
            throw new Error('Private secret ' + apiKey);
        }),
    );
    assert.equal(disconnected.status, 503);
    assert.ok(!(await disconnected.text()).includes(apiKey));
});

test('read BFF strips raw secret and key hash from owner-scoped metadata, rejects foreign errors', async () => {
    const readKeys = await handleAccountRead(
        read('keys', '?ironbroId=' + ironbroId),
        resourceContext('keys'),
        deps(async (path, _body, token) => {
            assert.equal(token, owner);
            assert.ok(path.includes('ironbroId='));
            return Response.json({
                keys: [
                    {
                        id: credentialId,
                        ironbroId,
                        keyPrefix: 'ibak_XXXX',
                        label: 'Claude Code',
                        scopes: ['ironbro:mcp'],
                        createdAt: new Date().toISOString(),
                        expiresAt: null,
                        revokedAt: null,
                        apiKey,
                        keyHash: 'h'.repeat(64),
                    },
                ],
            });
        }),
    );
    assert.equal(readKeys.status, 200);
    const text = await readKeys.text();
    assert.ok(!text.includes(apiKey));
    assert.ok(!text.includes('ibak_XXXX'));
    assert.ok(!text.includes('ironbro:mcp'));
    assert.ok(text.includes('Claude Code'));
    assert.ok(!text.includes('h'.repeat(64)));
    assert.equal(readKeys.headers.get('cache-control'), 'private, no-store');
    const unknown = await handleAccountRead(
        read('keys', '?ironbroId=' + ironbroId),
        resourceContext('keys'),
        deps(async () => Response.json({ internalEmail: 'secret@ironbro.dev' }, { status: 404 })),
    );
    assert.equal(unknown.status, 404);
    assert.ok(!(await unknown.text()).includes('secret@ironbro.dev'));
    assert.equal((await handleAccountRead(read('unknown'), resourceContext('unknown'), deps(never))).status, 404);
    assert.equal(
        (await handleAccountRead(read('keys', '?cursor=' + idempotencyKey), resourceContext('keys'), deps(never)))
            .status,
        400,
    );
});

test('ambiguous response can be retried with identical key UUID without a second credential', async () => {
    const received: string[] = [];
    let stored: Record<string, unknown> | undefined;
    const backend: AccountBackend = async (_path, body) => {
        const args = body as { idempotencyKey: string };
        received.push(args.idempotencyKey);
        if (!stored) {
            stored = keyData;
            throw new Error('Upstream sent response then connection dropped');
        }
        return Response.json(stored);
    };
    const response1 = await handleAccountMutation(
        mutation('generate', namedParams),
        context('generate'),
        deps(backend),
    );
    const response2 = await handleAccountMutation(
        mutation('generate', namedParams),
        context('generate'),
        deps(backend),
    );
    assert.equal(response1.status, 503);
    assert.deepEqual(await response2.json(), keyData);
    assert.deepEqual(received, [idempotencyKey, idempotencyKey]);
});
