import assert from 'node:assert/strict';
import { test } from 'node:test';
import { facetCounts } from './signalSetStats.utils.js';

test('facet distribution includes missing metadata rather than hiding the remainder', () => {
    assert.deepEqual(facetCounts([['agnostic'], ['agnostic'], [], []]), [
        { value: 'agnostic', count: 2 },
        { value: 'Not specified', count: 2 },
    ]);
});

test('facet distribution allows overlapping technologies without double-counting a single signal', () => {
    assert.deepEqual(facetCounts([['typescript', 'react', 'typescript'], ['react'], []]), [
        { value: 'react', count: 2 },
        { value: 'typescript', count: 1 },
        { value: 'Not specified', count: 1 },
    ]);
});

test('facet distribution handles no signals and no missing values', () => {
    assert.deepEqual(facetCounts([]), []);
    assert.deepEqual(facetCounts([['agnostic']]), [{ value: 'agnostic', count: 1 }]);
});
