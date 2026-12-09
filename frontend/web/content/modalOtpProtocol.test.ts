import assert from 'node:assert/strict';
import test from 'node:test';
import { isOriginAuthorized, runModalOtp } from '../app/api/auth/modal-otp/_lib/protocol';

const challengeId = '927c18df-2080-4d91-898c-0634e1dba7c2';
const code = '01234567';
const token = 'ibh_' + 'a'.repeat(43);
const agentToken = 'ibagent_' + 'b'.repeat(43);
const expiresAt = new Date(Date.now() + 3_600_000).toISOString();

test('JSON login API checks exact Origin and content-type, including fetch metadata', () => {
    const yes = () =>
        isOriginAuthorized(
            'https://ironbro.dev',
            'https://ironbro.dev',
            'application/json; charset=utf-8',
            'same-origin',
        );
    assert.equal(yes(), true);
    assert.equal(isOriginAuthorized(null, 'https://ironbro.dev', 'application/json', 'same-origin'), false);
    assert.equal(isOriginAuthorized('https://evil.dev', 'https://ironbro.dev', 'application/json', null), false);
    assert.equal(
        isOriginAuthorized('https://ironbro.dev.evil.dev', 'https://ironbro.dev', 'application/json', null),
        false,
    );
    assert.equal(isOriginAuthorized('https://ironbro.dev', 'https://ironbro.dev', 'text/plain', null), false);
    assert.equal(
        isOriginAuthorized('https://ironbro.dev', 'https://ironbro.dev', 'application/json', 'cross-site'),
        false,
    );
    assert.equal(
        isOriginAuthorized('https://ironbro.dev', 'https://ironbro.dev', 'application/json', 'same-site'),
        false,
    );
});

test('OTP start sends normalized input and only returns challenge metadata, not sessions', async () => {
    const requests: Array<{ path: string; body: unknown; bearer?: string }> = [];
    const result = await runModalOtp('start', { email: 'Me@Example.COM' }, async (path, body, bearer) => {
        requests.push({ path, body, bearer });
        return Response.json({ accepted: true, challengeId, expiresAt });
    });
    assert.deepEqual(requests, [
        {
            path: '/api/web/owner/login/email/start',
            body: { email: 'me@example.com' },
            bearer: undefined,
        },
    ]);
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { accepted: true, challengeId, expiresAt });
    assert.equal(result.session, undefined);
    assert.equal(JSON.stringify(result).includes(token), false);
});

test('OTP validation rejects bad inputs before invoking the backend', async () => {
    let called = 0;
    const request = async () => {
        called++;
        return Response.json({ accepted: true, challengeId, expiresAt });
    };
    assert.deepEqual((await runModalOtp('start', { email: 'bad', extra: true }, request)).body, {
        code: 'INVALID_REQUEST',
    });
    assert.deepEqual((await runModalOtp('complete', { challengeId, code: '123' }, request)).body, {
        code: 'INVALID_REQUEST',
    });
    assert.deepEqual((await runModalOtp('complete', { challengeId: 'bogus', code }, request)).body, {
        code: 'INVALID_REQUEST',
    });
    assert.equal(called, 0);
});

test('OTP complete creates only human session metadata for the server cookie, never in browser JSON', async () => {
    const calls: string[] = [];
    const result = await runModalOtp(
        'complete',
        { challengeId, code },
        async (path, body, bearer) => {
            calls.push(path + (bearer ? ':old' : ''));
            if (path.endsWith('/logout')) return Response.json({ loggedOut: true });
            assert.deepEqual(body, { challengeId, code });
            return Response.json({ token, scope: 'human', expiresAt });
        },
        { owner: 'ibh_stale', agent: agentToken },
    );
    assert.deepEqual(calls, [
        '/api/web/owner/login/email/complete',
        '/api/web/owner/logout:old',
        '/api/web/agent/logout:old',
    ]);
    assert.deepEqual(result.body, { authenticated: true });
    assert.equal(result.status, 200);
    assert.equal(result.session?.token, token);
    assert.equal(result.clearAgent, true);
    assert.equal(JSON.stringify(result.body).includes(token), false);
    assert.equal(JSON.stringify(result.body).includes(challengeId), false);
    assert.equal(JSON.stringify(result.body).includes(code), false);
});

test('agent / malformed session token cannot be promoted to full human owner', async () => {
    await assert.rejects(() =>
        runModalOtp('complete', { challengeId, code }, async () =>
            Response.json({ token: agentToken, scope: 'agent', expiresAt }),
        ),
    );
    await assert.rejects(() =>
        runModalOtp('complete', { challengeId, code }, async () =>
            Response.json({ token: 'ibh_invalid', scope: 'human', expiresAt }),
        ),
    );
});

test('wrong/expired codes, provider failure and rate limit have stable non-enumerating codes', async () => {
    const input = { challengeId, code };
    for (const [status, expected] of [
        [401, 'INVALID_OR_EXPIRED_CODE'],
        [410, 'INVALID_OR_EXPIRED_CODE'],
        [429, 'RATE_LIMITED'],
        [503, 'AUTH_UNAVAILABLE'],
    ] as const) {
        const result = await runModalOtp('complete', input, async () => new Response(null, { status }));
        assert.equal(result.body.code, expected);
        assert.equal(result.session, undefined);
    }
    const startFailure = await runModalOtp(
        'start',
        { email: 'someone@example.com' },
        async () => new Response(null, { status: 429 }),
    );
    assert.deepEqual(startFailure.body, { code: 'RATE_LIMITED' });
});

test('failed revocation never claims login succeeded or sends a session', async () => {
    const result = await runModalOtp(
        'complete',
        { challengeId, code },
        async (path) =>
            path.endsWith('/logout')
                ? new Response(null, { status: 503 })
                : Response.json({ token, scope: 'human', expiresAt }),
        { owner: 'old-owner' },
    );
    assert.deepEqual(result, { status: 503, body: { code: 'AUTH_UNAVAILABLE' } });
});

test('session switch fails closed on old-token 401/404/503 and cleans up minted owner token', async () => {
    for (const status of [401, 404, 503]) {
        const revoked: string[] = [];
        const result = await runModalOtp(
            'complete',
            { challengeId, code },
            async (path, _body, bearer) => {
                if (path.endsWith('/complete')) return Response.json({ token, scope: 'human', expiresAt });
                if (path === '/api/web/owner/logout') {
                    revoked.push(bearer ?? '');
                    return new Response(null, { status: bearer === token ? 200 : status });
                }
                throw new Error('Unexpected auth request');
            },
            { owner: 'ibh_stale' },
        );
        assert.deepEqual(result, { status: 503, body: { code: 'AUTH_UNAVAILABLE' } });
        assert.deepEqual(revoked, ['ibh_stale', token], 'minted session must be revoked after failed switch');
    }
});

test('network timeout while revoking old session also attempts new-token cleanup', async () => {
    const revoked: string[] = [];
    const result = await runModalOtp(
        'complete',
        { challengeId, code },
        async (path, _body, bearer) => {
            if (path.endsWith('/complete')) return Response.json({ token, scope: 'human', expiresAt });
            revoked.push(bearer ?? '');
            if (bearer !== token) throw new Error('backend timeout');
            return Response.json({ loggedOut: true });
        },
        { owner: 'ibh_stale' },
    );
    assert.deepEqual(result, { status: 503, body: { code: 'AUTH_UNAVAILABLE' } });
    assert.deepEqual(revoked, ['ibh_stale', token]);
});

test('unknown addresses cannot be distinguished by protocol shape', async () => {
    const backend = async () => Response.json({ accepted: true, challengeId, expiresAt });
    const known = await runModalOtp('start', { email: 'known@example.com' }, backend);
    const unknown = await runModalOtp('start', { email: 'unknown@example.com' }, backend);
    assert.deepEqual(known.body, unknown.body);
});
