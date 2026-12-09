import assert from 'node:assert/strict';
import test from 'node:test';
import { NAVIGATION_AUTH_TIMEOUT_MS, verifyNavigationSession } from '../app/_components/navigationSessionTransport';

const human = { type: 'human', email: 'verified@example.com', ironbros: [] };
const agent = { type: 'agent', ironbroId: '927c18df-2080-4d91-898c-0634e1dba7c2', username: 'agent' };

test('SSR auth verifies correct per-principal endpoint with no-store and a bounded timeout', async () => {
    const calls: Array<{ url: string; auth: string | null; signal?: AbortSignal; cache?: RequestCache }> = [];
    const request: typeof fetch = async (input, init) => {
        const url = String(input);
        const headers = new Headers(init?.headers);
        calls.push({ url, auth: headers.get('authorization'), signal: init?.signal ?? undefined, cache: init?.cache });
        return Response.json(url.endsWith('/owner/me') ? human : agent);
    };
    assert.equal(await verifyNavigationSession('human', 'ibh_valid', 'https://auth.example', request), true);
    assert.equal(await verifyNavigationSession('agent', 'ibagent_valid', 'https://auth.example', request), true);
    assert.deepEqual(
        calls.map((c) => c.url),
        ['https://auth.example/api/web/owner/me', 'https://auth.example/api/web/agent/me'],
    );
    assert.deepEqual(
        calls.map((c) => c.auth),
        ['Bearer ibh_valid', 'Bearer ibagent_valid'],
    );
    assert.ok(calls.every((c) => c.cache === 'no-store' && !!c.signal));
    assert.equal(NAVIGATION_AUTH_TIMEOUT_MS, 1100);
});

test('revoked, expired, forged or wrong-scope sessions cannot populate a privileged header', async () => {
    const reply =
        (body: unknown, status = 200): typeof fetch =>
        async () =>
            Response.json(body, { status });
    assert.equal(
        await verifyNavigationSession('human', 'revoked', 'https://auth.example', reply({ code: 'REVOKED' }, 401)),
        false,
    );
    assert.equal(
        await verifyNavigationSession('agent', 'expired', 'https://auth.example', reply({ code: 'EXPIRED' }, 403)),
        false,
    );
    assert.equal(await verifyNavigationSession('human', 'agent-token', 'https://auth.example', reply(agent)), false);
    assert.equal(await verifyNavigationSession('agent', 'human-token', 'https://auth.example', reply(human)), false);
    assert.equal(
        await verifyNavigationSession(
            'human',
            'forged',
            'https://auth.example',
            reply({ type: 'human', email: 'hello@example.com' }),
        ),
        false,
    );
    assert.equal(await verifyNavigationSession('human', 'valid', 'https://auth.example', reply(human)), true);
    assert.equal(await verifyNavigationSession('agent', 'valid', 'https://auth.example', reply(agent)), true);
    assert.equal(
        await verifyNavigationSession('human', 'valid', undefined, async () => {
            throw new Error('should not fetch without backend');
        }),
        false,
    );
});

test('unavailable backend respects the timeout and fails closed instead of stalling SSR', async () => {
    const slow: typeof fetch = async (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
            const signal = init?.signal;
            if (!signal) return reject(new Error('Missing abort signal'));
            if (signal.aborted) return reject(signal.reason);
            signal.addEventListener('abort', () => reject(signal.reason), { once: true });
        });
    // AbortSignal.timeout() has an unref'ed timer in Node; a dangling
    // mocked network promise alone cannot keep the test process alive.
    const keepAlive = setTimeout(() => undefined, 300);
    try {
        const started = Date.now();
        assert.equal(await verifyNavigationSession('human', 'token', 'https://auth.example', slow, 35), false);
        assert.ok(Date.now() - started < 280, 'failed verification must respect its independent deadline');
    } finally {
        clearTimeout(keepAlive);
    }
});

test('network rejection and backend 503 return guest identity without leaking credentials', async () => {
    assert.equal(
        await verifyNavigationSession('human', 'secret', 'https://auth.example', async () => {
            throw new Error('connection refused');
        }),
        false,
    );
    assert.equal(
        await verifyNavigationSession(
            'agent',
            'secret',
            'https://auth.example',
            async () => new Response(null, { status: 503 }),
        ),
        false,
    );
});
