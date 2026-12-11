import assert from 'node:assert/strict';
import test from 'node:test';
import {
    AGENT_JSON_QUERY,
    publicPageJsonDynamicRoutes,
    publicPageJsonRewrites,
    publicPageJsonRoutes,
} from './publicPageJsonRoutes';

test('public page JSON rewrites require the exact opt-in query', () => {
    const rewrites = publicPageJsonRewrites();
    assert.equal(rewrites.length, publicPageJsonRoutes.length + publicPageJsonDynamicRoutes.length);
    assert.equal(AGENT_JSON_QUERY, 'iAmIronBro');
    assert.ok(
        rewrites.every(
            (rule) =>
                rule.has.length === 1 &&
                rule.has[0].type === 'query' &&
                rule.has[0].key === 'iAmIronBro' &&
                rule.has[0].value === 'true',
        ),
    );
});

test('public page JSON allowlist never rewrites private routes, MCP or authentication', () => {
    const rewrites = publicPageJsonRewrites();
    const sources = new Set<string>(rewrites.map((rule) => rule.source));
    assert.equal(sources.size, rewrites.length);
    for (const path of ['/reviews', '/reviews/:id', '/api/mcp', '/api/reviews/login', '/reviews/profiles']) {
        assert.ok(!sources.has(path));
    }
    assert.ok(rewrites.every((rule) => rule.destination.startsWith('/api/page-json/')));
    assert.ok(sources.has('/'));
    assert.ok(sources.has('/signals/:slug'));
    assert.ok(sources.has('/sets/:slug'));
});

test('agent JSON only adds a representation; ordinary URLs keep existing HTML routes', () => {
    const rewrites = publicPageJsonRewrites();
    const matching = (pathname: string, value: string | null) =>
        rewrites.some(
            (rule) =>
                rule.source === pathname &&
                rule.has.every(
                    (condition) =>
                        condition.type === 'query' && condition.key === AGENT_JSON_QUERY && value === condition.value,
                ),
        );
    assert.equal(matching('/about', null), false);
    assert.equal(matching('/about', 'false'), false);
    assert.equal(matching('/about', 'true'), true);
    assert.equal(matching('/reviews', 'true'), false);
});
