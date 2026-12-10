import assert from 'node:assert/strict';
import { test } from 'node:test';

import { McpSignalQuery_Schema } from '@iron-bro/contracts/mcp';
import { McpHttpError } from './mcp.errors.js';
import { resolveSignalFilters, xorFilterValues } from './resolveSignalFilters.js';

const id = '11111111-1111-4111-8111-111111111111';
const profile = {
    category: 'SEC' as const,
    architectureStyles: ['monolith', 'microservices'],
    projectContext: { languages: ['typescript', 'javascript'], frameworks: ['react'] },
    size: 20,
};

test('exact signalId is retained through filter resolution and does not require profile defaults', () => {
    const signalId = '00000000-0000-4000-8000-000000000123';
    const parsed = McpSignalQuery_Schema.parse({ signalId });
    assert.equal(resolveSignalFilters(parsed).effective.signalId, signalId);
    assert.equal(resolveSignalFilters(parsed, profile).effective.signalId, signalId);
});

test('array XOR deduplicates, removes overlap, retains distinct values and sorts', () => {
    assert.deepEqual(xorFilterValues(['a', 'b', 'b'], ['b', 'c', 'c']), ['a', 'c']);
    assert.deepEqual(xorFilterValues(['react'], ['react']), []);
    assert.deepEqual(xorFilterValues(['react'], []), ['react']);
    assert.deepEqual(xorFilterValues([], ['react']), ['react']);
});

test('sparse profile resolves per-facet and scalar overrides without mutating defaults', () => {
    const snapshot = JSON.stringify(profile);
    const raw = McpSignalQuery_Schema.parse({
        reviewProfileId: id,
        area: 'frontend',
        architectureStyles: ['microservices', 'serverless'],
        projectContext: { languages: ['javascript', 'python'], tools: ['eslint'] },
    });
    const { effective, includeEffectiveFilters } = resolveSignalFilters(raw, profile);
    assert.deepEqual(effective, {
        category: 'SEC',
        area: 'frontend',
        architectureStyles: ['monolith', 'serverless'],
        projectContext: { languages: ['python', 'typescript'], frameworks: ['react'], tools: ['eslint'] },
        size: 20,
    });
    assert.equal(includeEffectiveFilters, true);
    assert.equal(JSON.stringify(profile), snapshot);
});

test('overlapping values toggle off, absent facets inherit, [] is no-op', () => {
    const result = resolveSignalFilters(
        McpSignalQuery_Schema.parse({
            reviewProfileId: id,
            category: 'CRS',
            projectContext: { frameworks: ['react'], languages: [] },
        }),
        profile,
    );
    assert.deepEqual(result.effective, {
        category: 'CRS',
        architectureStyles: ['microservices', 'monolith'],
        projectContext: { languages: ['javascript', 'typescript'] },
        size: 20,
    });
});

test('withheld is a disclosure sentinel; explicit array replaces withheld, explicit withheld overrides array', () => {
    const base = { category: 'SEC' as const, projectContext: { languages: 'withheld' as const, tools: ['eslint'] } };
    const request = McpSignalQuery_Schema.parse({
        projectContext: { languages: ['typescript'], tools: 'withheld' },
    });
    assert.deepEqual(resolveSignalFilters(request, base).effective.projectContext, {
        languages: ['typescript'],
        tools: 'withheld',
    });
});

test('only a profile ID AND explicitly supplied projectContext warrant expanded output', () => {
    for (const input of [
        { reviewProfileId: id },
        { projectContext: {} },
        { reviewProfileId: id, category: 'SEC' },
        {},
    ]) {
        assert.equal(resolveSignalFilters(McpSignalQuery_Schema.parse(input), profile).includeEffectiveFilters, false);
    }
    assert.equal(
        resolveSignalFilters(McpSignalQuery_Schema.parse({ reviewProfileId: id, projectContext: {} }), profile)
            .includeEffectiveFilters,
        true,
    );
});

test('request scalar size wins over profile, otherwise fallback applies after merge', () => {
    assert.equal(resolveSignalFilters(McpSignalQuery_Schema.parse({ category: 'ARC' }), profile).effective.size, 20);
    assert.equal(resolveSignalFilters(McpSignalQuery_Schema.parse({ size: 30 }), profile).effective.size, 30);
    assert.equal(
        resolveSignalFilters(McpSignalQuery_Schema.parse({ setId: '00000000-0000-4000-8000-000000000044' })).effective
            .size,
        10,
    );
});

test('invalid agnostic conflicts fail after resolution, never silently discard values', () => {
    assert.throws(
        () => resolveSignalFilters(McpSignalQuery_Schema.parse({ architectureStyles: ['agnostic', 'monolith'] })),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_FILTERS',
    );
    assert.throws(
        () =>
            resolveSignalFilters(McpSignalQuery_Schema.parse({ projectContext: { languages: ['agnostic'] } }), {
                projectContext: { languages: ['typescript'] },
            }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_FILTERS',
    );
});
