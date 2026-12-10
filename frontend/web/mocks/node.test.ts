import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { after, test } from 'node:test';
import { startNodeMocks } from './node';

const token = 'ibh_' + 'a'.repeat(43);
let scopes: string[] = [];
let ownerHits = 0;
let registrationHits = 0;
let realReviewHits = 0;

const upstream = createServer((_req, res) => {
    const req = _req;
    const respond = (status: number, body: unknown) => {
        res.writeHead(status, { 'content-type': 'application/json' });
        res.end(JSON.stringify(body));
    };
    if (req.url === '/api/web/owner/me') {
        ownerHits++;
        if (req.headers.authorization !== 'Bearer ' + token) return respond(401, { code: 'INVALID_SESSION' });
        return respond(200, {
            type: 'human', email: 'owner@example.com',
            ironbros: [{ ironbroId: '11111111-1111-4111-8111-111111111111' }],
        });
    }
    if (req.url === '/api/web/owner/access') {
        if (req.headers.authorization !== 'Bearer ' + token) return respond(401, { code: 'INVALID_SESSION' });
        return respond(200, {
            superuserScopes: scopes,
            superuserExpiresAt: new Date(Date.now() + 300_000).toISOString(),
        });
    }
    if (req.url === '/api/web/privacy/anonymization' || req.url === '/api/web/security/safeguards') {
        realReviewHits++;
        return respond(503, { code: 'REAL_SETTINGS_UNAVAILABLE' });
    }
    if (req.url === '/api/web/registration/create') {
        registrationHits++;
        return respond(503, { code: 'REGISTRATION_UNAVAILABLE' });
    }
    if (req.url === '/api/web/owner/login/password') {
        return respond(401, { code: 'INVALID_CREDENTIALS' });
    }
    return respond(404, { code: 'NOT_FOUND' });
});

test('scoped Node interceptor mocks only review reads/writes; real auth and registration pass through', async () => {
    await new Promise<void>((resolve) => upstream.listen(0, '127.0.0.1', resolve));
    const address = upstream.address();
    assert.ok(address && typeof address !== 'string');
    const base = 'http://127.0.0.1:' + address.port;
    process.env.IRON_BRO_BACKEND_URL = base;
    process.env.IRON_BRO_MSW_NODE = 'true';
    startNodeMocks();

    const headers = { authorization: 'Bearer ' + token };
    const get = (path: string) => fetch(base + path, { headers });
    const put = (path: string, value: unknown) => fetch(base + path, {
        method: 'PUT',
        headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify(value),
    });
    const denied = await fetch(base + '/api/web/privacy/anonymization');
    assert.equal(denied.status, 401);

    const retention = await get('/api/web/privacy/anonymization');
    assert.equal(retention.status, 200);
    assert.equal((await retention.json() as { autoAnonymizeAfterHours: number | null }).autoAnonymizeAfterHours, null);
    const withoutScope = await put('/api/web/privacy/anonymization', {
        autoAnonymizeAfterHours: 12, expectedAutoAnonymizeAfterHours: null,
    });
    assert.equal(withoutScope.status, 403);
    scopes = ['reviews:anonymization', 'reviews:safeguards'];
    const saved = await put('/api/web/privacy/anonymization', {
        autoAnonymizeAfterHours: 12, expectedAutoAnonymizeAfterHours: null,
    });
    assert.equal(saved.status, 200);
    const conflict = await put('/api/web/privacy/anonymization', {
        autoAnonymizeAfterHours: 24, expectedAutoAnonymizeAfterHours: null,
    });
    assert.equal(conflict.status, 409);
    const reloaded = await get('/api/web/privacy/anonymization');
    assert.equal((await reloaded.json() as { autoAnonymizeAfterHours: number }).autoAnonymizeAfterHours, 12);

    const guards = await get('/api/web/security/safeguards');
    assert.equal(guards.status, 200);
    const body = await guards.json() as { policies: Array<{ category: string; requireHumanApproval: boolean }> };
    const policy = body.policies.find((item) => item.category === 'CDQ');
    assert.ok(policy);
    const applied = await put('/api/web/security/safeguards', {
        updates: [{
            category: 'CDQ',
            expectedRequireHumanApproval: policy.requireHumanApproval,
            requireHumanApproval: !policy.requireHumanApproval,
        }],
    });
    assert.equal(applied.status, 200);

    const registration = await get('/api/web/registration/create');
    assert.equal(registration.status, 503);
    assert.equal(registrationHits, 1);
    const login = await fetch(base + '/api/web/owner/login/password', { method: 'POST' });
    assert.equal(login.status, 401);
    assert.equal(realReviewHits, 0);
    assert.ok(ownerHits > 0);
});

after(async () => {
    await new Promise<void>((resolve, reject) => {
        upstream.close((err) => err ? reject(err) : resolve());
    });
});
