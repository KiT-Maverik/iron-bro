import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import type { createApp as CreateApp } from '../../../app.js';
import { mcpApiRoutes } from '@iron-bro/api/mcp';

const key = 'a'.repeat(64);
const userId = '11111111-1111-4111-8111-111111111111';
let createApp: typeof CreateApp;
before(async () => {
    process.env.IRON_BRO_INTERNAL_API_KEY = key;
    ({ createApp } = await import('../../../app.js'));
});
test('threshold endpoints refuse anonymous or forged caller IDs', async () => {
    for (const route of [mcpApiRoutes.getThresholds, mcpApiRoutes.setThresholds]) {
        assert.equal((await supertest(createApp()).post(route).send({})).status, 401);
        assert.equal(
            (
                await supertest(createApp())
                    .post(route)
                    .set('x-ironbro-internal-key', key)
                    .set('x-ironbro-user-id', 'not-a-uuid')
                    .send({})
            ).status,
            401,
        );
    }
});
test('threshold endpoints reject malformed policies before database access', async () => {
    for (const payload of [
        { expectedRevision: 0, rules: [], userId },
        { expectedRevision: -1, rules: [] },
        { expectedRevision: 0, rules: [{ kind: 'score', metric: 'rating', operator: 'gte', threshold: '2' }] },
        { expectedRevision: 0, rules: [], extra: 1 },
    ]) {
        const response = await supertest(createApp())
            .post(mcpApiRoutes.setThresholds)
            .set('x-ironbro-internal-key', key)
            .set('x-ironbro-user-id', userId)
            .send(payload);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    }
});
