import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogSearchQuery, resolveCatalogFilters } from './catalog';

test('the server chooses AI engineering for unfiltered catalog requests', () => {
    assert.deepEqual(resolveCatalogFilters({}), { category: 'AIE' });
    assert.deepEqual(resolveCatalogFilters({ category: 'ARC' }), { category: 'ARC' });
    assert.deepEqual(resolveCatalogFilters({ area: 'mcp' }), { area: 'mcp' });
    assert.deepEqual(resolveCatalogFilters({ category: 'all' }), {});
    assert.equal(catalogSearchQuery(resolveCatalogFilters({})), 'category=AIE');
    assert.equal(catalogSearchQuery(resolveCatalogFilters({ category: 'all' }), true), 'category=all');
});

test('catalog search params preserve independent technology facets and reject arrays', () => {
    const selected = resolveCatalogFilters({
        category: 'ARC',
        area: 'frontend',
        languages: 'typescript',
        frameworks: 'react',
        runtimes: 'nodejs',
        tools: 'eslint',
    });
    assert.deepEqual(selected, {
        category: 'ARC',
        area: 'frontend',
        languages: 'typescript',
        frameworks: 'react',
        runtimes: 'nodejs',
        tools: 'eslint',
    });
    assert.equal(
        catalogSearchQuery(selected),
        'category=ARC&area=frontend&languages=typescript&frameworks=react&runtimes=nodejs&tools=eslint',
    );
    assert.deepEqual(resolveCatalogFilters({ languages: ['typescript', 'python'] }), { category: 'AIE' });
    assert.deepEqual(resolveCatalogFilters({ frameworks: 'agnostic' }), { category: 'AIE', frameworks: 'agnostic' });
    assert.deepEqual(resolveCatalogFilters({ category: 'all', languages: 'typescript' }), { languages: 'typescript' });
});
