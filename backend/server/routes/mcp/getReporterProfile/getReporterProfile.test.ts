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

test('get_reporter_profile refuses requests without internal credentials', async () => {
    const res = await supertest(createApp()).post(mcpApiRoutes.getReporterProfile).send({});
    assert.equal(res.status, 401);
});
test('get_reporter_profile does not accept arbitrary user IDs', async () => {
    const res = await supertest(createApp())
        .post(mcpApiRoutes.getReporterProfile)
        .set('x-ironbro-internal-key', 'a'.repeat(64))
        .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
        .send({ userId: '22222222-2222-4222-8222-222222222222' });
    assert.equal(res.status, 400);
});
