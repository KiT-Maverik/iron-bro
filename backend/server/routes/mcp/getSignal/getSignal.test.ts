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

test('get_signal backend route requires the internal service key', async () => {
    const response = await supertest(createApp()).post(mcpApiRoutes.getSignal).send({ id: 'AIE-001' });
    assert.equal(response.status, 401);
});

test('get_signal rejects invalid codes and caller identity before database access', async () => {
    for (const payload of [
        { id: 'AIE-000' },
        { id: 'ZZZ-001' },
        { id: 'AIE-2147483648' },
        { id: 'AIE-001', userId },
    ]) {
        const response = await supertest(createApp())
            .post(mcpApiRoutes.getSignal)
            .set('x-ironbro-internal-key', key)
            .set('x-ironbro-user-id', userId)
            .send(payload);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    }
});
