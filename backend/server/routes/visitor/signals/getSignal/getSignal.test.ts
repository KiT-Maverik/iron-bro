import type { createApp as createAppType } from '../../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';

let createApp: typeof createAppType;

before(async () => {
    ({ createApp } = await import('../../../../app.js'));
});

test('get route rejects overlong signal slugs before database access', async () => {
    const path = `${apiModule.visitor}${visitorRoute.signal.getById('a'.repeat(161))}`;
    const response = await supertest(createApp()).get(path);
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    assert.equal(response.headers['access-control-allow-origin'], '*');
});

test('get route rejects invalid slug characters before database access', async () => {
    const path = `${apiModule.visitor}${visitorRoute.signal.getById('bad%20slug')}`;
    const response = await supertest(createApp()).get(path);
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
});
