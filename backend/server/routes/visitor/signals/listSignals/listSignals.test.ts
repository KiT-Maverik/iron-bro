import type { createApp as createAppType } from '../../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';

let createApp: typeof createAppType;

before(async () => {
    ({ createApp } = await import('../../../../app.js'));
});

test('public signal list normalizes oversized and unsupported limits before SQL', async () => {
    const { ListSignals_Input_Schema } = await import('@iron-bro/contracts/api');
    for (const limit of ['10', '50', '10000', '-1', 'invalid']) {
        assert.equal(ListSignals_Input_Schema.parse({ limit }).limit, 8, limit);
    }
    assert.equal(ListSignals_Input_Schema.parse({ limit: '24' }).limit, 24);
});

test('list route rejects missing/invalid filters before database access', async () => {
    const path = `${apiModule.visitor}${visitorRoute.signal.index}`;
    for (const query of [
        '?category=unknown',
        '?category=EFC&category=ARC',
        '?category=EFC&cursor=',
        '?category=EFC&cursor=v1.malformed',
        '?category=EFC&languages=typescript&languages=python',
        '?category=EFC&frameworks=',
        '?category=EFC&page=0',
        '?category=EFC&page=-4',
        '?category=EFC&page=abc',
        '?category=EFC&page=2&page=3',
        '?sortBy=privateRank',
        '?sortBy=weight&sortOrder=none',
        '?sortOrder=desc',
        '?sortBy=weight&sortBy=rating',
    ]) {
        const response = await supertest(createApp()).get(path + query);
        assert.equal(response.status, 400, query);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
        assert.equal(response.headers['access-control-allow-origin'], '*');
    }
});
