import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';
import { handleModalOtp, type ModalOtpDependencies } from '../app/api/auth/modal-otp/_lib/handler';

const base = 'https://ironbro.dev/api/auth/modal-otp/';
const challengeId = '927c18df-2080-4d91-898c-0634e1dba7c2';
const ownerToken = 'ibh_' + 'a'.repeat(43);
const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();
const request = (action: string, payload: unknown, headers: Record<string, string> = {}): NextRequest =>
    new NextRequest(base + action, {
        method: 'POST',
        headers: {
            origin: 'https://ironbro.dev',
            'content-type': 'application/json',
            'sec-fetch-site': 'same-origin',
            ...headers,
        },
        body: JSON.stringify(payload),
    });
const params = (action: string) => ({ params: Promise.resolve({ action }) });
const deps = (post: ModalOtpDependencies['post'], secureCookie = true): ModalOtpDependencies => ({
    post,
    clientHeaders: () => ({
        'x-ironbro-auth-client': 'test-signed-client',
        'x-ironbro-auth-client-sig': 'test-signed-client-signature',
    }),
    ownerCookie: '__Host-ironbro_meatbag_session',
    agentCookie: '__Host-ironbro_agent_session',
    secureCookie,
});
const success = async (path: string) =>
    Response.json(
        path.endsWith('/start')
            ? { accepted: true, challengeId, expiresAt }
            : path.endsWith('/complete')
              ? { token: ownerToken, scope: 'human', expiresAt }
              : { loggedOut: true },
    );

test('actual BFF supplies signed trusted-client headers for both #248 OTP endpoints', async () => {
    const seen: string[] = [];
    const post: ModalOtpDependencies['post'] = async (path, _body, _token, headers) => {
        assert.deepEqual(headers, {
            'x-ironbro-auth-client': 'test-signed-client',
            'x-ironbro-auth-client-sig': 'test-signed-client-signature',
        });
        seen.push(path);
        return success(path);
    };
    const loginStart = await handleModalOtp(request('start', { email: 'me@example.com' }), params('start'), deps(post));
    assert.equal(loginStart.status, 200);
    const loginComplete = await handleModalOtp(
        request('complete', { challengeId, code: '12345678' }),
        params('complete'),
        deps(post),
    );
    assert.equal(loginComplete.status, 200);
    assert.deepEqual(seen, [
        '/api/web/owner/login/email/start',
        '/api/web/owner/login/email/complete',
    ]);
});

test('actual Next BFF start sends no-store challenge without owner session token', async () => {
    const response = await handleModalOtp(
        request('start', { email: 'me@example.com' }),
        params('start'),
        deps(success),
    );
    assert.equal(response.status, 200);
    assert.match(response.headers.get('cache-control') ?? '', /no-store/);
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(response.headers.get('set-cookie'), null);
    assert.deepEqual(await response.json(), { accepted: true, challengeId, expiresAt });
});

test('actual Next BFF complete sets secure HttpOnly owner cookie and no token in JSON', async () => {
    const response = await handleModalOtp(
        request('complete', { challengeId, code: '01234567' }),
        params('complete'),
        deps(success),
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { authenticated: true });
    const header = response.headers.get('set-cookie') ?? '';
    assert.match(header, /__Host-ironbro_meatbag_session=ibh_/);
    assert.match(header, /HttpOnly/i);
    assert.match(header, /Secure/i);
    assert.match(header, /SameSite=Lax/i);
    assert.match(header, /Path=\//i);
    assert.match(response.headers.get('cache-control') ?? '', /no-store/);
});

test('Next behind a proxy accepts a matching public Origin and Host, not its internal URL', async () => {
    const request = new NextRequest('http://localhost:3000/api/auth/modal-otp/start', {
        method: 'POST',
        headers: {
            host: '127.0.0.1:3101',
            origin: 'http://127.0.0.1:3101',
            'content-type': 'application/json',
            'sec-fetch-site': 'same-origin',
        },
        body: JSON.stringify({ email: 'me@example.com' }),
    });
    const response = await handleModalOtp(request, params('start'), deps(success));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('set-cookie'), null);
});

test('same-origin JSON CSRF/Fetch Metadata checks fail before backend invocation', async () => {
    let calls = 0;
    const backend = async () => {
        calls++;
        return Response.json({ accepted: true, challengeId, expiresAt });
    };
    const rejectedHeaders: Record<string, string>[] = [
        { origin: 'https://evil.test' },
        { origin: 'https://ironbro.dev.attacker.test' },
        { 'sec-fetch-site': 'cross-site' },
        { 'sec-fetch-site': 'same-site' },
        { 'content-type': 'text/plain' },
        { origin: '' },
    ];
    for (const headers of rejectedHeaders) {
        const response = await handleModalOtp(
            request('start', { email: 'me@example.com' }, headers),
            params('start'),
            deps(backend),
        );
        assert.equal(response.status, 403);
        assert.match(response.headers.get('cache-control') ?? '', /no-store/);
    }
    assert.equal(calls, 0);
});

test('oversized body without Content-Length is rejected by streamed byte count', async () => {
    let calls = 0;
    const response = await handleModalOtp(
        request('start', { email: 'me@example.com', filler: 'x'.repeat(3_000) }),
        params('start'),
        deps(async () => {
            calls++;
            return Response.json({ accepted: true, challengeId, expiresAt });
        }),
    );
    assert.equal(response.status, 400);
    assert.equal(calls, 0);
    assert.deepEqual(await response.json(), { code: 'INVALID_REQUEST' });
    assert.match(response.headers.get('cache-control') ?? '', /no-store/);
});

test('old agent revocation failure must not install the new owner cookie', async () => {
    const response = await handleModalOtp(
        request(
            'complete',
            { challengeId, code: '01234567' },
            {
                cookie: '__Host-ironbro_agent_session=ibagent_' + 'b'.repeat(43),
            },
        ),
        params('complete'),
        deps(async (path) =>
            path.endsWith('/logout')
                ? new Response(null, { status: 503 })
                : Response.json({ token: ownerToken, scope: 'human', expiresAt }),
        ),
    );
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('set-cookie'), null);
    assert.deepEqual(await response.json(), { code: 'AUTH_UNAVAILABLE' });
});

test('invalid human session response never installs an owner cookie', async () => {
    const response = await handleModalOtp(
        request('complete', { challengeId, code: '01234567' }),
        params('complete'),
        deps(async () =>
            Response.json({
                token: 'ibagent_' + 'b'.repeat(43),
                scope: 'agent',
                expiresAt,
            }),
        ),
    );
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('set-cookie'), null);
});

test('expired session never creates a new cookie or announces success', async () => {
    const response = await handleModalOtp(
        request('complete', { challengeId, code: '01234567' }),
        params('complete'),
        deps(async () =>
            Response.json({
                token: ownerToken,
                scope: 'human',
                expiresAt: '2020-01-01T00:00:00.000Z',
            }),
        ),
    );
    assert.equal(response.status, 503);
    assert.equal(response.headers.get('set-cookie'), null);
});

test('invalid methods and endpoints fail closed and stay private', async () => {
    const response = await handleModalOtp(
        request('something-else', { email: 'me@example.com' }),
        params('something-else'),
        deps(success),
    );
    assert.equal(response.status, 404);
    assert.match(response.headers.get('cache-control') ?? '', /no-store/);
});
