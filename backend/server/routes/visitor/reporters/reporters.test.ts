import type { createApp as createAppType } from '../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';

let createApp: typeof createAppType;
before(async () => {
    ({ createApp } = await import('../../../app.js'));
});

test('Hall of Fame list rejects invalid non-limit pagination before database access', async () => {
    const path = `${apiModule.visitor}${visitorRoute.reporter.index}`;
    for (const query of ['?offset=-1', '?offset=10001', '?page=2']) {
        const res = await supertest(createApp()).get(path + query);
        assert.equal(res.status, 400, query);
        assert.equal(res.body.code, 'INVALID_ARGUMENTS');
        assert.equal(res.headers['access-control-allow-origin'], '*');
        assert.equal(res.headers['cache-control'], 'no-store');
    }
});

test('reporter endpoints share enum-constrained pagination limit parsing', async () => {
    const { ListReporters_Input_Schema, GetReporter_Input_Schema } = await import('@iron-bro/contracts/api');
    const id = '11111111-1111-4111-8111-111111111111';
    for (const limit of ['10', '50', '10000', '-1', 'invalid']) {
        assert.equal(ListReporters_Input_Schema.parse({ limit }).limit, 8, limit);
        assert.equal(GetReporter_Input_Schema.parse({ id, limit }).limit, 8, limit);
    }
});

test('Hall of Fame detail rejects invalid public ID and hidden parameters', async () => {
    const path = `${apiModule.visitor}${visitorRoute.reporter.getById('not-a-uuid')}`;
    const res = await supertest(createApp()).get(path);
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'INVALID_ARGUMENTS');
    assert.equal(res.headers['access-control-allow-origin'], '*');
});
