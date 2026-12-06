import assert from 'node:assert/strict';
import { test } from 'node:test';
import supertest from 'supertest';

process.env.IRON_BRO_INTERNAL_API_KEY = '0123456789abcdef0123456789abcdef';
const { createApp } = await import('../../app.js');

test('retired issuance and completion HTTP routes are not registered even with a private service key', async () => {
    const app = createApp();
    const obsolete = [
        '/api/mcp/get-signals',
        '/api/mcp/get-signals-premium',
        '/api/mcp/get-review-signals',
        '/api/mcp/get-sampled-signals',
        '/api/mcp/reviews/complete',
    ];
    for (const path of obsolete) {
        const response = await supertest(app)
            .post(path)
            .set('x-ironbro-internal-key', process.env.IRON_BRO_INTERNAL_API_KEY!)
            .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
            .send({});
        assert.equal(response.status, 404, path);
    }
});
