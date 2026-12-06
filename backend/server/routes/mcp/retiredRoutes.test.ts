import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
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

test('production service exports no retired delivery pipeline or premium-only authorization', () => {
    const source = readFileSync(new URL('../../services/mcp/mcp.service.ts', import.meta.url), 'utf8');
    for (const symbol of [
        'deliverFreeSignals',
        'deliverPremiumSignals',
        'deliverReviewSignals',
        'deliverSampledSignals',
        'deliverSignals',
        'issueSignals',
    ]) {
        assert.doesNotMatch(
            source,
            new RegExp('\\b(?:export\\s+)?(?:async\\s+)?function\\s+' + symbol + '\\b'),
            symbol + ' cannot be reintroduced into the production MCP service',
        );
    }
    assert.doesNotMatch(source, /PREMIUM_REQUIRED/, 'legacy paid authorization cannot control v2 report persistence');
});
