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
test('get_news requires trusted service authentication', async () => {
    const response = await supertest(createApp()).post(mcpApiRoutes.getNews).send({});
    assert.equal(response.status, 401);
});
test('get_news rejects caller-controlled identity and arbitrary options before touching DB', async () => {
    for (const input of [{ userId }, { afterNewsId: 25 }, { limit: 200 }]) {
        const response = await supertest(createApp())
            .post(mcpApiRoutes.getNews)
            .set('x-ironbro-internal-key', key)
            .set('x-ironbro-user-id', userId)
            .send(input);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    }
});
