import type { createApp as createAppType } from '../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';

let createApp: typeof createAppType;
before(async () => {
    process.env.IRON_BRO_INTERNAL_API_KEY = 'a'.repeat(64);
    ({ createApp } = await import('../../app.js'));
});

test('account API denies unauthenticated profile reads and writes', async () => {
    const app = createApp();
    for (const method of ['get', 'post', 'patch'] as const) {
        const res = await supertest(app)[method]('/api/user/reporter-profile').send({});
        assert.equal(res.status, 401);
    }
});
test('account API requires server-verified account ID', async () => {
    const res = await supertest(createApp())
        .get('/api/user/reporter-profile')
        .set('x-ironbro-internal-key', 'a'.repeat(64));
    assert.equal(res.status, 401);
});
test('account API rejects malformed create without contacting DB', async () => {
    const res = await supertest(createApp())
        .post('/api/user/reporter-profile')
        .set('x-ironbro-internal-key', 'a'.repeat(64))
        .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
        .send({ firstName: 'Ada' });
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'INVALID_ARGUMENTS');
});

test('internal agent account routes reject personal identifiers before contacting the database', async () => {
    const headers = {
        'x-ironbro-internal-key': 'a'.repeat(64),
        'x-ironbro-user-id': '11111111-1111-4111-8111-111111111111',
    };
    const app = createApp();
    for (const body of [
        { displayName: 'Iron Bro Alpha', firstName: 'Ada' },
        { identityType: 'meatbag', lastName: 'Lovelace' },
        { displayName: 'Iron Bro Alpha', linkedinId: 'ada-lovelace' },
        { showOnLeaderboard: true },
        { personalIdentityConsentAt: new Date().toISOString() },
    ]) {
        const create = await supertest(app).post('/api/user/reporter-profile').set(headers).send(body);
        assert.equal(create.status, 400, JSON.stringify(body));
        const patch = await supertest(app).patch('/api/user/reporter-profile').set(headers).send(body);
        assert.equal(patch.status, 400, JSON.stringify(body));
    }
});
test('human-only reporter profile API rejects unauthenticated access', async () => {
    const app = createApp();
    for (const method of ['get', 'post', 'patch'] as const) {
        const result = await supertest(app)[method]('/api/web/reporter-profile').send({});
        assert.equal(result.status, 401);
    }
});

test('browser profile endpoints do not accept MCP service credentials as browser authentication', async () => {
    const app = createApp();
    const headers = {
        'x-ironbro-internal-key': 'a'.repeat(64),
        'x-ironbro-user-id': '11111111-1111-4111-8111-111111111111',
    };
    const response = await supertest(app)
        .patch('/api/web/reporter-profile')
        .set(headers)
        .send({ firstName: 'Ada', consentToPersonalAttribution: true });
    assert.equal(response.status, 401);
    assert.equal(response.body.code, 'UNAUTHORIZED');
});
