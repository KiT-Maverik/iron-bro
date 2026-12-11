import assert from 'node:assert/strict';
import test from 'node:test';
import { signalCategories, signalAreas, validCategory, validArea } from './categories';
import { categoryLabel, areaLabel, reviewAreaLabels } from './categoryLabel';

test('catalog filters follow the canonical DB/API taxonomy', () => {
    assert.equal(signalCategories.length, 13);
    assert.equal(signalAreas.length, 23);
    for (const category of signalCategories) {
        assert.equal(validCategory(category), category);
        assert.ok(categoryLabel(category).trim());
    }
    for (const area of signalAreas) {
        assert.equal(validArea(area), area);
        assert.ok(areaLabel(area).trim());
    }
});

test('invalid, retired and multi-valued filters are rejected', () => {
    for (const invalid of ['', ['security', 'architecture'], 'not-a-category', 'frontend', null]) {
        assert.equal(validCategory(invalid), null);
    }
    for (const invalid of ['', ['mcp', 'rag'], 'not-an-area', null]) {
        assert.equal(validArea(invalid), null);
    }
    assert.equal(validArea('types'), 'types');
    assert.equal(validArea('mcp'), 'mcp');
});

test('every supported review area has an explicit human-readable label', () => {
    assert.deepEqual(Object.keys(reviewAreaLabels).sort(), [...signalAreas].sort());
    for (const area of signalAreas) {
        assert.equal(areaLabel(area), reviewAreaLabels[area]);
        assert.notEqual(areaLabel(area), area, area + ' should not expose a raw slug');
    }
    assert.equal(areaLabel('data-pipelines'), 'Data Pipelines');
    assert.equal(areaLabel('agent-workflows'), 'Agent Workflows');
    assert.equal(areaLabel('model-integration'), 'Model Integration');
    assert.equal(areaLabel('cross-cutting'), 'Cross-cutting');
});

test('presentation preserves meaningful acronyms', () => {
    assert.equal(categoryLabel('CDQ'), 'Code Quality');
    assert.equal(categoryLabel('AIE'), 'AI engineering');
    assert.equal(areaLabel('ci-cd'), 'CI/CD');
    assert.equal(areaLabel('mcp'), 'MCP');
    assert.equal(areaLabel('rag'), 'RAG');
});
