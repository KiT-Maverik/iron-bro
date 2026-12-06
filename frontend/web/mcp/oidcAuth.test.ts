import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, type KeyObject } from 'node:crypto';
import { after, test } from 'node:test';
import { MCP_REQUIRED_SCOPE, mcpOAuthConfigured, verifyMcpBearerToken } from './oidcAuth';

const issuer = 'https://issuer.example.test';
const audience = 'https://ironbro.example.test/api/mcp';
const userId = 'a02052f4-fd0d-44c6-9d32-adfa76f62a95';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const { privateKey: rotatedPrivate, publicKey: rotatedPublic } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const savedEnv = { ...process.env };
const originalFetch = globalThis.fetch;
const now = () => Math.floor(Date.now() / 1000);

function jwks(key: KeyObject, kid = 'first') {
    return { keys: [{ ...key.export({ format: 'jwk' }), kty: 'RSA', alg: 'RS256', use: 'sig', kid }] };
}
function token(overrides: Record<string, unknown> = {}, key = privateKey, kid = 'first') {
    const head = Buffer.from(JSON.stringify({ alg: 'RS256', kid, typ: 'at+jwt' })).toString('base64url');
    const body = Buffer.from(
        JSON.stringify({
            iss: issuer,
            sub: 'subject-1',
            aud: audience,
            iat: now() - 5,
            nbf: now() - 5,
            exp: now() + 300,
            scope: MCP_REQUIRED_SCOPE,
            ...overrides,
        }),
    ).toString('base64url');
    return head + '.' + body + '.' + sign('RSA-SHA256', Buffer.from(head + '.' + body), key).toString('base64url');
}
function setup() {
    process.env.IRON_BRO_MCP_OIDC_ISSUER = issuer;
    process.env.IRON_BRO_MCP_OIDC_AUDIENCE = audience;
    process.env.IRON_BRO_MCP_OIDC_ALLOWED_CLIENT_IDS = 'trusted-client-1,trusted-client-2';
    process.env.IRON_BRO_MCP_OIDC_JWKS_JSON = JSON.stringify(jwks(publicKey));
    delete process.env.IRON_BRO_MCP_OIDC_JWKS_URI;
    process.env.IRON_BRO_BACKEND_URL = 'http://127.0.0.1:4000';
    process.env.IRON_BRO_INTERNAL_API_KEY = '0123456789abcdef0123456789abcdef';
    const seen: Array<{ url: string; headers: Headers; body: unknown }> = [];
    globalThis.fetch = async (input, init) => {
        const url = String(input);
        const headers = new Headers(init?.headers);
        const body: unknown = init?.body ? JSON.parse(String(init.body)) : undefined;
        seen.push({ url, headers, body });
        return Response.json({ userId });
    };
    return seen;
}
after(() => {
    for (const key of Object.keys(process.env)) if (!(key in savedEnv)) delete process.env[key];
    Object.assign(process.env, savedEnv);
    globalThis.fetch = originalFetch;
});
const verify = (jwt?: string) => verifyMcpBearerToken(new Request('https://ironbro.example.test/api/mcp'), jwt);

test('valid signed OAuth access token maps server-side to a stable owner and preserves verified scope', async () => {
    const calls = setup();
    assert.equal(mcpOAuthConfigured(), true);
    const auth = await verify(token());
    assert.equal(auth?.extra?.userId, userId);
    assert.deepEqual(auth?.scopes, [MCP_REQUIRED_SCOPE]);
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.url, 'http://127.0.0.1:4000/api/mcp/auth/resolve');
    assert.deepEqual(calls[0]?.body, { issuer, subject: 'subject-1' });
    assert.equal(calls[0]?.headers.get('x-ironbro-internal-key'), process.env.IRON_BRO_INTERNAL_API_KEY);
    assert.equal(calls[0]?.headers.get('authorization'), null);
});

test('no credential, malformed JWT, unsigned token and fake UUID never provision', async () => {
    const calls = setup();
    assert.equal(await verify(), undefined);
    assert.equal(await verify('totally-not-a-jwt'), undefined);
    assert.equal(await verify('a.b.c'), undefined);
    assert.equal(await verify(token({ sub: '' })), undefined);
    assert.equal(calls.length, 0);
});

test('issuer/audience/time constraints reject tokens before account creation', async () => {
    const calls = setup();
    for (const claims of [
        { iss: 'https://attacker.example.test' },
        { aud: 'https://other.example.test' },
        { exp: now() - 1 },
        { nbf: now() + 1000 },
        { iat: now() + 1000 },
        { exp: now() + 7200 },
    ])
        assert.equal(await verify(token(claims)), undefined);
    assert.equal(calls.length, 0);
});

test('wrong signing key and unknown kid cannot authenticate', async () => {
    const calls = setup();
    assert.equal(await verify(token({}, rotatedPrivate)), undefined);
    assert.equal(await verify(token({}, privateKey, 'unknown')), undefined);
    assert.equal(calls.length, 0);
});

test('valid but under-scoped token yields 403-capable metadata, without provisioning', async () => {
    const calls = setup();
    const result = await verify(token({ scope: 'profile:read', scp: [] }));
    assert.equal(result?.extra, undefined);
    assert.deepEqual(result?.scopes, ['profile:read']);
    assert.equal(calls.length, 0);
});

test('JWKS key rotation changes the valid signing key', async () => {
    const calls = setup();
    process.env.IRON_BRO_MCP_OIDC_JWKS_JSON = JSON.stringify(jwks(rotatedPublic, 'second'));
    assert.equal((await verify(token({}, rotatedPrivate, 'second')))?.extra?.userId, userId);
    assert.equal(await verify(token()), undefined);
    assert.equal(calls.length, 1);
});

test('misconfigured OAuth and unavailable private provisioning fail closed', async () => {
    const calls = setup();
    delete process.env.IRON_BRO_MCP_OIDC_ISSUER;
    assert.equal(mcpOAuthConfigured(), false);
    assert.equal(await verify(token()), undefined);
    assert.equal(calls.length, 0);
    setup();
    globalThis.fetch = async () => new Response('unavailable', { status: 503 });
    assert.equal(await verify(token()), undefined);
});

test('multi-tenant subjects are forwarded only after cryptographic verification', async () => {
    const calls = setup();
    await verify(token({ sub: 'subject-1' }));
    await verify(token({ sub: 'subject-2' }));
    assert.deepEqual(
        calls.map((request) => request.body),
        [
            { issuer, subject: 'subject-1' },
            { issuer, subject: 'subject-2' },
        ],
    );
});

test('resource audience and OAuth authorized party are validated independently for multi-audience tokens', async () => {
    const calls = setup();
    const multiAudience = [audience, 'https://another-resource.example.test'];
    const authorized = { aud: multiAudience, azp: 'trusted-client-1', client_id: 'trusted-client-1' };
    assert.equal((await verify(token(authorized)))?.extra?.userId, userId);
    assert.equal((await verify(token({ aud: multiAudience, azp: 'trusted-client-2' })))?.extra?.userId, userId);
    for (const overrides of [
        { aud: multiAudience },
        { aud: multiAudience, azp: audience },
        { aud: multiAudience, azp: 'unregistered-client' },
        { aud: multiAudience, azp: 'trusted-client-1', client_id: 'trusted-client-2' },
        { aud: ['https://other.example.test'], azp: 'trusted-client-1' },
    ]) {
        assert.equal(await verify(token(overrides)), undefined);
    }
    assert.equal(calls.length, 2, 'rejected claims must never reach account provisioning');
    delete process.env.IRON_BRO_MCP_OIDC_ALLOWED_CLIENT_IDS;
    assert.equal(await verify(token(authorized)), undefined, 'multi-audience tokens fail closed without client policy');
});
