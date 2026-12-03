import type { createApp as createAppType } from '../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { mcpApiRoutes } from '@iron-bro/api/mcp';

const key = 'a'.repeat(64);
let createApp: typeof createAppType;

before(async () => {
    process.env.IRON_BRO_INTERNAL_API_KEY = key;
    ({ createApp } = await import('../../../app.js'));
});

test('getSignalsPremium refuses untrusted HTTP callers', async () => {
    const response = await supertest(createApp()).post(mcpApiRoutes.getSignalsPremium).send({});
    assert.equal(response.status, 401);
});

test('getSignalsPremium rejects malformed arguments before database work', async () => {
    const response = await supertest(createApp())
        .post(mcpApiRoutes.getSignalsPremium)
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
        .send({ category: 'not-a-category' });
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
});

test('premium tool also validates cursor before database access', async () => {
    const response = await supertest(createApp())
        .post(mcpApiRoutes.getSignalsPremium)
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
        .send({ category: 'EFC', idempotencyKey: '11111111-1111-4111-8111-111111111111', cursor: 'not-a-real-cursor' });
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_CURSOR');
});
