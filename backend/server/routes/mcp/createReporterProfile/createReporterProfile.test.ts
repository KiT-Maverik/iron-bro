import type { createApp as createAppType } from '../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { mcpApiRoutes } from '@iron-bro/api/mcp';

let createApp: typeof createAppType;
before(async () => {
    process.env.IRON_BRO_INTERNAL_API_KEY = 'a'.repeat(64);
    ({ createApp } = await import('../../../app.js'));
});

test('create_reporter_profile refuses unauthenticated creation', async () => {
    const res = await supertest(createApp()).post(mcpApiRoutes.createReporterProfile).send({});
    assert.equal(res.status, 401);
});
test('create_reporter_profile rejects injected human identity fields and caller account IDs', async () => {
    const app = createApp();
    const headers = {
        'x-ironbro-internal-key': 'a'.repeat(64),
        'x-ironbro-user-id': '11111111-1111-4111-8111-111111111111',
    };
    const profile = { firstName: 'Ada', lastName: 'Lovelace', linkedinId: 'ada-lovelace' };
    for (const invalid of [
        profile,
        { ...profile, showOnLeaderboard: false, userId: '22222222-2222-4222-8222-222222222222' },
        { ...profile, linkedinId: 'https://evil.example/in/user', showOnLeaderboard: false },
        { ...profile, linkedinUrl: 'https://linkedin.com/in/ada-lovelace', showOnLeaderboard: false },
    ]) {
        const res = await supertest(app).post(mcpApiRoutes.createReporterProfile).set(headers).send(invalid);
        assert.equal(res.status, 400);
        assert.equal(res.body.code, 'INVALID_ARGUMENTS');
    }
});
