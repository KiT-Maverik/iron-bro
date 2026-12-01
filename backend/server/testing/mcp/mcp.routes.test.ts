import assert from 'node:assert/strict';
import {before, test} from 'node:test';
import supertest from 'supertest';

const key = 'a'.repeat(64);
const userId = '11111111-1111-4111-8111-111111111111';
let createApp: typeof import('../../app.js').createApp;

before(async () => {
  process.env.IRON_BRO_INTERNAL_API_KEY = key;
  ({createApp} = await import('../../app.js'));
});

test('MCP business endpoints reject unauthenticated direct HTTP traffic', async () => {
  const response = await supertest(createApp()).post('/api/mcp/signals')
    .send({category:'ci'});
  assert.equal(response.status, 401);
});

test('trusted service cannot send arbitrary invalid user identity', async () => {
  const response = await supertest(createApp()).post('/api/mcp/signals')
    .set('x-ironbro-internal-key', key)
    .set('x-ironbro-user-id', 'arbitrary')
    .send({category:'ci'});
  assert.equal(response.status, 401);
});

test('invalid category and enormous size are rejected before querying PostgreSQL', async () => {
  for (const payload of [{category:'nonexistent'}, {category:'ci',size:10000},
      {categories:['ci'], size:10}, {category:'ci',exclude:Array(101).fill('CI-001')}]) {
    const response = await supertest(createApp()).post('/api/mcp/signals')
      .set('x-ironbro-internal-key', key).set('x-ironbro-user-id', userId)
      .send(payload);
    assert.equal(response.status, 400);
    assert.equal(response.body.code, 'INVALID_ARGUMENTS');
  }
});
