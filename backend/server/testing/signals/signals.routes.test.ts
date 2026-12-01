import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import supertest from 'supertest';

let createApp: typeof import('../../app.js').createApp;

before(async () => {
  ({createApp} = await import('../../app.js'));
});

test('visitor API rejects missing, unknown or repeated categories without DB work', async () => {
  for (const query of ['', '?category=unknown', '?category=ci&category=testing',
     '?category=ci&limit=10000', '?category=ci&cursor=']) {
    const response = await supertest(createApp()).get('/api/visitor/signals' + query);
    assert.equal(response.status, 400, query);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
    assert.equal(response.headers['access-control-allow-origin'], '*');
  }
});

test('visitor detail rejects invalid ID before DB work', async () => {
  const response = await supertest(createApp()).get('/api/visitor/signals/' + 'a'.repeat(129));
  assert.equal(response.status, 400);
  assert.equal(response.body.code, 'INVALID_ARGUMENTS');
});
