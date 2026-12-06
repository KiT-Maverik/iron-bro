import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { mcpApiBase, mcpApiRoutes } from '@iron-bro/api/mcp';
import { StartReview_Input_Schema, StartReview_Output_Schema } from '@iron-bro/contracts/mcp';
import { createMcpRoute } from './createMcpRoute.js';

test('start-review selector conflicts return typed INVALID_FILTERS without reaching persistence', async () => {
    const app = express();
    app.use(express.json());
    app.use(
        mcpApiBase,
        createMcpRoute(mcpApiRoutes.startReview, StartReview_Input_Schema, StartReview_Output_Schema, async () => {
            throw new Error('Invalid request must never reach the operation');
        }),
    );
    const a = randomUUID();
    const b = randomUUID();
    const key = randomUUID();
    for (const input of [
        { idempotencyKey: key, signalId: a, signalIds: [b] },
        { idempotencyKey: key, signalIds: [a], sampling: { mode: 'random' } },
    ]) {
        const response = await supertest(app).post(mcpApiRoutes.startReview).send(input);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'INVALID_FILTERS');
    }
    const malformed = await supertest(app)
        .post(mcpApiRoutes.startReview)
        .send({ idempotencyKey: key, signalIds: [] });
    assert.equal(malformed.status, 400);
    assert.equal(malformed.body.code, 'INVALID_ARGUMENTS');
});
