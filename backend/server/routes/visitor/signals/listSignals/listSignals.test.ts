import type { createApp as createAppType } from '../../../../app.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';
import { apiModule, visitorRoute } from '@iron-bro/api';

let createApp: typeof createAppType;

before(async () => {
    ({ createApp } = await import('../../../../app.js'));
});

test('list route rejects missing/invalid filters before database access', async () => {
    const path = `${apiModule.visitor}${visitorRoute.signal.index}`;
    for (const query of [
        '?category=unknown',
        '?category=EFC&category=ARC',
        '?category=EFC&limit=10000',
        '?category=EFC&cursor=',
        '?category=EFC&cursor=v1.malformed',
        '?category=EFC&languages=typescript&languages=python',
        '?category=EFC&frameworks=',
        '?category=EFC&page=0',
        '?category=EFC&page=-4',
        '?category=EFC&page=abc',
        '?category=EFC&page=2&page=3',
    ]) {
        const response = await supertest(createApp()).get(path + query);
        assert.equal(response.status, 400, query);
        assert.equal(response.body.code, 'INVALID_ARGUMENTS');
        assert.equal(response.headers['access-control-allow-origin'], '*');
    }
});
