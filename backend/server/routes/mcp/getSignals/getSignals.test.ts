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

test('MCP get_signals refuses an anonymous caller', async () => {
    const result = await supertest(createApp()).post(mcpApiRoutes.getSignals).send({ category: 'engineering-efficiency' });
    assert.equal(result.status, 401);
});

test('MCP get_signals refuses a self-asserted invalid identity', async () => {
    const result = await supertest(createApp())
        .post(mcpApiRoutes.getSignals)
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', 'not-a-uuid')
        .send({ category: 'engineering-efficiency' });
    assert.equal(result.status, 401);
});

test('MCP get_signals validates bounded category queries before DB access', async () => {
    for (const payload of [
        { category: 'nonexistent' },
        { category: 'engineering-efficiency', size: 10000 },
        { categories: ['engineering-efficiency'], size: 10 },
        { category: 'engineering-efficiency', exclude: ['CI-001'] },
        { category: 'engineering-efficiency', cursor: '' },
        { category: 'engineering-efficiency', cursor: 'x'.repeat(513) },
    ]) {
        const response = await supertest(createApp())
            .post(mcpApiRoutes.getSignals)
            .set('x-ironbro-internal-key', key)
            .set('x-ironbro-user-id', userId)
            .send(payload);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    }
});

test('get_signals returns INVALID_CURSOR for a syntactically valid but incompatible token', async () => {
    const response = await supertest(createApp())
        .post(mcpApiRoutes.getSignals)
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', userId)
        .send({ category: 'engineering-efficiency', cursor: 'not-a-real-cursor' });
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_CURSOR');
});

test('get_signals requires category, area or setId before any database query', async () => {
    const response = await supertest(createApp())
        .post(mcpApiRoutes.getSignals)
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', userId)
        .send({});
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'FILTER_REQUIRED');
});
