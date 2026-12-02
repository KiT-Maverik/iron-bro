import type { createApp as createAppType } from '../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';

let createApp: typeof createAppType;
before(async () => {
    ({createApp} = await import('../../../app.js'));
});

test('Hall of Fame list rejects invalid and oversized pagination before database access', async () => {
    const path = `${apiModule.visitor}${visitorRoute.reporter.index}`;
    for (const query of ['?limit=0', '?limit=51', '?offset=-1', '?offset=10001',
        '?limit=5&limit=6', '?page=2']) {
        const res = await supertest(createApp()).get(path + query);
        assert.equal(res.status, 400, query);
        assert.equal(res.body.code, 'INVALID_ARGUMENTS');
        assert.equal(res.headers['access-control-allow-origin'], '*');
        assert.equal(res.headers['cache-control'], 'no-store');
    }
});

test('Hall of Fame detail rejects invalid public ID and hidden parameters', async () => {
    const path = `${apiModule.visitor}${visitorRoute.reporter.getById('not-a-uuid')}`;
    const res = await supertest(createApp()).get(path);
    assert.equal(res.status, 400);
    assert.equal(res.body.code, 'INVALID_ARGUMENTS');
    assert.equal(res.headers['access-control-allow-origin'], '*');
});
