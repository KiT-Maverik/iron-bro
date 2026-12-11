import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deriveSignalSetCoverage } from './setMetadata.js';
const one = { category: 'ARC', areas: ['backend', 'frontend'] };
const two = { category: 'ARC', areas: ['backend', 'ci-cd'] };
const three = { category: 'SEC', areas: ['frontend'] };
test('empty set has no derived metadata', () => {
    assert.deepEqual(deriveSignalSetCoverage([]), { areas: [], categories: [] });
});
test('membership derives distinct sorted areas and category counts', () => {
    assert.deepEqual(deriveSignalSetCoverage([one, two, three]), {
        areas: ['backend', 'ci-cd', 'frontend'],
        categories: [
            { category: 'ARC', count: 2 },
            { category: 'SEC', count: 1 },
        ],
    });
});
test('removing final member or changing member areas is reflected at next read', () => {
    assert.deepEqual(deriveSignalSetCoverage([one, three]).areas, ['backend', 'frontend']);
    assert.deepEqual(deriveSignalSetCoverage([three]), {
        areas: ['frontend'],
        categories: [{ category: 'SEC', count: 1 }],
    });
    assert.deepEqual(deriveSignalSetCoverage([{ ...three, areas: ['security'] }]).areas, ['security']);
    assert.deepEqual(deriveSignalSetCoverage([]).areas, []);
});
