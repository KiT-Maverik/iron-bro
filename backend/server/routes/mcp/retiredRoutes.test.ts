import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
        '/api/mcp/auth/claim/complete',
        '/api/mcp/auth/register',
        '/api/mcp/auth/claim/start',
        '/api/mcp/auth/claim/status',
        '/api/mcp/auth/claim/email/verify',
        '/api/mcp/auth/claim/x/start',
        '/api/mcp/auth/claim/x/verify',
        '/api/mcp/web-login-code',
        '/api/web/auth/exchange',
    ];
    for (const path of obsolete) {
        const response = await supertest(app)
            .post(path)
            .set('x-ironbro-internal-key', process.env.IRON_BRO_INTERNAL_API_KEY!)
            .set('x-ironbro-user-id', '11111111-1111-4111-8111-111111111111')
            .send({});
        // A retired /api/web path can be rejected first by the canonical
        // session guard, whereas removed MCP paths fall through to 404.
        if (path === '/api/web/auth/exchange') assert.equal(response.status, 401, path);
        else assert.equal(response.status, 404, path);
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

test('public contract barrels never export old free/premium/review/sample issuance or completion schemas', async () => {
    const publicEntrypoints = [
        await import('@iron-bro/contracts'),
        await import('@iron-bro/contracts/mcp'),
        await import('@iron-bro/contracts/api'),
    ];
    const obsolete = /^(?:GetSignals(?:Premium)?|GetSampledSignals|GetReviewSignals|CompleteReviewSession)/;
    for (const entrypoint of publicEntrypoints) {
        assert.deepEqual(
            Object.keys(entrypoint).filter((name) => obsolete.test(name)),
            [],
            'retired review alternatives cannot be published by the general-purpose contracts package',
        );
    }
});

test('production source code cannot depend on the isolated legacy issuance testing adapter', () => {
    const root = fileURLToPath(new URL('../../../../', import.meta.url));
    const violations: string[] = [];
    const excluded = new Set(['node_modules', 'dist', '.next', 'coverage']);
    const walk = (dir: string) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            if (excluded.has(entry.name)) continue;
            const location = join(dir, entry.name);
            if (entry.isDirectory()) {
                walk(location);
                continue;
            }
            if (!/\.[cm]?[jt]sx?$/.test(entry.name) || /\.(test|integration|spec)\.[cm]?[jt]sx?$/.test(entry.name))
                continue;
            const contents = readFileSync(location, 'utf8');
            if (
                contents.includes('@iron-bro/contracts/testing/legacy') ||
                contents.includes('legacyIssuance.test.js')
            ) {
                violations.push(location.slice(root.length));
            }
        }
    };
    for (const part of ['backend/server', 'frontend/web', 'shared/api']) {
        walk(join(root, part));
    }
    assert.deepEqual(violations, [], 'legacy issuance test adapter must not be linked into production');
});
