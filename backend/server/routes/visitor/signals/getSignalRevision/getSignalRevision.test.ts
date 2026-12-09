import type { createApp as createAppType } from '../../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';

let createApp: typeof createAppType;
before(async () => {
    ({ createApp } = await import('../../../../app.js'));
});

test('published revision GET validates both identity and canonical revision number before DB access', async () => {
    const id = '11111111-1111-4111-8111-111111111111';
    for (const version of ['0', '-1', '1.0', '1e3', '2147483648', 'bad']) {
        const path = `${apiModule.visitor}${visitorRoute.signal.getRevision(id, version)}`;
        const response = await supertest(createApp()).get(path);
        assert.equal(response.status, 400, version);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    }
    const malformed = `${apiModule.visitor}${visitorRoute.signal.getRevision('invalid', 1)}`;
    const result = await supertest(createApp()).get(malformed);
    assert.equal(result.status, 400);
    assert.equal(result.body.code, 'INVALID_ARGUMENTS');
    assert.equal(result.headers['access-control-allow-origin'], '*');
});
