import type { createApp as createAppType } from '../../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';

let createApp: typeof createAppType;

before(async () => {
    ({ createApp } = await import('../../../../app.js'));
});

test('statistics endpoint rejects invalid ID before querying storage', async () => {
    const path = `${apiModule.visitor}${visitorRoute.signal.statistics('x'.repeat(129))}`;
    const response = await supertest(createApp()).get(path);
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    assert.equal(response.headers['access-control-allow-origin'], '*');
});
