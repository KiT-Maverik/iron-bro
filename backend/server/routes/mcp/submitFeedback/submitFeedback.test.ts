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

test('feedback endpoint rejects calls without trusted service authentication', async () => {
    const response = await supertest(createApp()).post(mcpApiRoutes.submitFeedback).send({
        type: 'bug',
        message: 'The MCP tool unexpectedly returns an invalid response.',
        idempotencyKey: userId,
    });
    assert.equal(response.status, 401);
});

test('feedback endpoint requires verified identity before accepting payloads', async () => {
    const response = await supertest(createApp())
        .post(mcpApiRoutes.submitFeedback)
        .set('x-ironbro-internal-key', key)
        .send({
            type: 'bug',
            message: 'The MCP tool unexpectedly returns an invalid response.',
            idempotencyKey: userId,
        });
    assert.equal(response.status, 401);
});

test('feedback endpoint rejects invalid, oversized and identity-spoofing payloads before DB', async () => {
    for (const payload of [
        {},
        { type: 'unknown', message: 'A'.repeat(50), idempotencyKey: userId },
        { type: 'bug', message: 'x'.repeat(5001), idempotencyKey: userId },
        { type: 'bug', message: 'The server returned an error.', idempotencyKey: userId, userId },
        { type: 'bug', message: 'The server returned an error.', idempotencyKey: userId, status: 'resolved' },
    ]) {
        const response = await supertest(createApp())
            .post(mcpApiRoutes.submitFeedback)
            .set('x-ironbro-internal-key', key)
            .set('x-ironbro-user-id', userId)
            .send(payload);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    }
});
