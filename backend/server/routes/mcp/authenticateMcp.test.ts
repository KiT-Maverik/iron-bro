import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import supertest from 'supertest';

process.env.IRON_BRO_INTERNAL_API_KEY = '0123456789abcdef0123456789abcdef';
const { authenticateMcpService, authenticateMcp } = await import('./authenticateMcp.js');
const key = process.env.IRON_BRO_INTERNAL_API_KEY;
function app() {
    const server = express();
    server.get('/private', authenticateMcpService, (_req, res) => res.json({ ok: true }));
    server.get('/owner', authenticateMcp, (req, res) =>
        res.json({ owner: (req as typeof req & { mcpUserId: string }).mcpUserId }),
    );
    return server;
}
test('private MCP boundary refuses unauthenticated clients before reading owner header', async () => {
    const server = app();
    assert.equal((await supertest(server).get('/private')).status, 401);
    assert.equal((await supertest(server).get('/private').set('x-ironbro-internal-key', 'incorrect')).status, 401);
    assert.equal(
        (await supertest(server).get('/owner').set('x-ironbro-user-id', 'a02052f4-fd0d-44c6-9d32-adfa76f62a95')).status,
        401,
    );
});
test('only the private resolver can operate with a service key alone', async () => {
    const server = app();
    assert.equal((await supertest(server).get('/private').set('x-ironbro-internal-key', key)).status, 200);
    assert.equal((await supertest(server).get('/owner').set('x-ironbro-internal-key', key)).status, 401);
    assert.equal(
        (
            await supertest(server)
                .get('/owner')
                .set('x-ironbro-internal-key', key)
                .set('x-ironbro-user-id', 'not-a-uuid')
        ).status,
        401,
    );
    const accepted = await supertest(server)
        .get('/owner')
        .set('x-ironbro-internal-key', key)
        .set('x-ironbro-user-id', 'a02052f4-fd0d-44c6-9d32-adfa76f62a95');
    assert.equal(accepted.status, 200);
    assert.equal(accepted.body.owner, 'a02052f4-fd0d-44c6-9d32-adfa76f62a95');
});
