import type { createApp as createAppType } from '../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { mcpApiRoutes } from '@iron-bro/api/mcp';

const key = 'a'.repeat(64);
const userId = '11111111-1111-4111-8111-111111111111';
let createApp: typeof createAppType;

before(async () => {
    process.env.IRON_BRO_INTERNAL_API_KEY = key;
    ({ createApp } = await import('../../../app.js'));
});

test('get_sets is protected by the same service authentication', async () => {
    const response = await supertest(createApp()).post(mcpApiRoutes.getSets).send({});
    assert.equal(response.status, 401);
});
test('get_sets cannot accept caller-controlled identity or unknown arguments', async () => {
    const response = await supertest(createApp())
        .post(mcpApiRoutes.getSets)
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', userId)
        .send({ userId });
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
});

test('get_sets rejects unsupported set types before any database query', async () => {
    const response = await supertest(createApp())
        .post(mcpApiRoutes.getSets)
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', userId)
        .send({ type: 'not-a-real-type' });
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
});
