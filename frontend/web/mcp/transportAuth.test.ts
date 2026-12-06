import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { after, test } from 'node:test';
import { POST } from '../app/api/mcp/route';

const originalFetch = globalThis.fetch;
const oldEnv = { ...process.env };
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const issuer = 'https://issuer.transport.test';
const audience = 'https://ironbro.transport.test/api/mcp';
const owners: Record<string, string> = {
    alpha: '11111111-1111-4111-8111-111111111111',
    beta: '22222222-2222-4222-8222-222222222222',
};
const requests: Array<{ url: string; ownerHeader: string | null; subject: string | null }> = [];

function jwt(sub = 'alpha', scope = 'ironbro:mcp') {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'transport' })).toString('base64url');
    const payload = Buffer.from(
        JSON.stringify({
            iss: issuer,
            sub,
            aud: audience,
            iat: now - 10,
            nbf: now - 10,
            exp: now + 300,
            scope,
        }),
    ).toString('base64url');
    return (
        header +
        '.' +
        payload +
        '.' +
        sign('RSA-SHA256', Buffer.from(header + '.' + payload), privateKey).toString('base64url')
    );
}

function configure() {
    process.env.IRON_BRO_MCP_OIDC_ISSUER = issuer;
    process.env.IRON_BRO_MCP_OIDC_AUDIENCE = audience;
    process.env.IRON_BRO_MCP_OIDC_JWKS_JSON = JSON.stringify({
        keys: [{ ...publicKey.export({ format: 'jwk' }), kty: 'RSA', kid: 'transport', alg: 'RS256', use: 'sig' }],
    });
    delete process.env.IRON_BRO_MCP_OIDC_JWKS_URI;
    process.env.IRON_BRO_BACKEND_URL = 'http://127.0.0.1:4000';
    process.env.IRON_BRO_INTERNAL_API_KEY = '0123456789abcdef0123456789abcdef';
    requests.length = 0;
    globalThis.fetch = async (input, init) => {
        const url = String(input);
        const headers = new Headers(init?.headers);
        const subject =
            init?.body && url.endsWith('/auth/resolve')
                ? (JSON.parse(String(init.body)) as { subject: string }).subject
                : null;
        requests.push({ url, ownerHeader: headers.get('x-ironbro-user-id'), subject });
        if (url.endsWith('/auth/resolve')) return Response.json({ userId: owners[subject ?? ''] });
        if (url.endsWith('/sets')) return Response.json({ sets: [] });
        throw Error('Unexpected private API path');
    };
}
after(() => {
    for (const key of Object.keys(process.env)) if (!(key in oldEnv)) delete process.env[key];
    Object.assign(process.env, oldEnv);
    globalThis.fetch = originalFetch;
});

async function rpc(method: string, params: unknown, bearer?: string) {
    const response = await POST(
        new Request('https://ironbro.transport.test/api/mcp', {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                accept: 'application/json, text/event-stream',
                'mcp-protocol-version': '2025-06-18',
                ...(bearer === undefined ? {} : { authorization: 'Bearer ' + bearer }),
            },
            body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        }),
    );
    const text = await response.text();
    const frames = text
        .split(/\r?\n/)
        .filter((line) => line.trimStart().startsWith('data:'))
        .map((line) => {
            try {
                return JSON.parse(line.trimStart().slice(5).trim());
            } catch {
                return null;
            }
        })
        .filter((event) => event !== null);
    const events = frames.length
        ? frames
        : (() => {
              try {
                  return [JSON.parse(text)];
              } catch {
                  return [];
              }
          })();
        return { status: response.status, events, text };
}

test('MCP HTTP rejects absent, malformed and insufficient-scope authorization before dispatch', async () => {
    configure();
    assert.equal((await rpc('tools/list', {})).status, 401);
    assert.equal((await rpc('tools/list', {}, 'invalid.jwt')).status, 401);
    assert.equal((await rpc('tools/list', {}, jwt('alpha', 'profile:read'))).status, 403);
    assert.equal(requests.length, 0);
});

test('authenticated MCP tools/list returns only registered v2 tools', async () => {
    configure();
    const result = await rpc('tools/list', {}, jwt());
    assert.equal(result.status, 200, result.text);
    const encoded = JSON.stringify(result.events);
    for (const name of ['start_review', 'next_batch', 'get_pending_signals', 'report', 'get_sets'])
        assert.match(encoded, new RegExp('"' + name + '"'));
    for (const old of [
        'get_signals',
        'get_signals_premium',
        'get_review_signals',
        'get_sampled_signals',
        'complete_review_session',
    ])
        assert.doesNotMatch(encoded, new RegExp('"' + old + '"'));
});

test('authenticated tools/call forwards a different verified owner per OIDC subject', async () => {
    configure();
    const first = await rpc('tools/call', { name: 'get_sets', arguments: {} }, jwt('alpha'));
    const second = await rpc('tools/call', { name: 'get_sets', arguments: {} }, jwt('beta'));
    assert.equal(first.status, 200, first.text);
    assert.equal(second.status, 200, second.text);
    assert.match(JSON.stringify(first.events), /sets/);
    assert.deepEqual(
        requests.filter((r) => r.subject).map((r) => r.subject),
        ['alpha', 'beta'],
    );
    assert.deepEqual(
        requests.filter((r) => r.url.endsWith('/sets')).map((r) => r.ownerHeader),
        [owners.alpha, owners.beta],
    );
});
