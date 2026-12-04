import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasSetFacetFilters, matchesSetFacets, parseSetFacetFilters, setDirectoryUrl } from './setFilters.js';

test('set directory filter URLs preserve type, facets and pagination', () => {
    const filters = parseSetFacetFilters({ languages: 'typescript', frameworks: 'react' });
    assert.equal(hasSetFacetFilters(filters), true);
    assert.equal(
        setDirectoryUrl('faang', filters, 2, 8),
        '/sets?page=2&pageSize=8&kind=faang&languages=typescript&frameworks=react',
    );
    assert.equal(parseSetFacetFilters({ category: ['AIE', 'ARC'] }).category, undefined);
});

test('coverage filters intersect across fields and include explicit agnostic values', () => {
    const set = {
        categories: ['AIE'],
        areas: ['frontend'],
        languages: ['agnostic'],
        frameworks: ['react'],
    };
    assert.equal(matchesSetFacets(set, { languages: 'typescript', frameworks: 'react' }), true);
    assert.equal(matchesSetFacets(set, { languages: 'python', area: 'backend' }), false);
    assert.equal(matchesSetFacets(set, { languages: 'agnostic' }), true);
    assert.equal(matchesSetFacets(set, { frameworks: 'angular' }), false);
    assert.equal(matchesSetFacets(set, {}), true);
});
