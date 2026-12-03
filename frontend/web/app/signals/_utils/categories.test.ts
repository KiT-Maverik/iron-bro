import assert from 'node:assert/strict';
import test from 'node:test';

import { signalCategories, validCategory } from './categories';
import { categoryLabel } from './categoryLabel';

test('category navigation follows the canonical list endpoint contract', () => {
    assert.equal(signalCategories.length, 24);
    assert.equal(new Set(signalCategories).size, signalCategories.length);
    for (const category of signalCategories) {
        assert.equal(validCategory(category), category);
        assert.ok(categoryLabel(category).trim());
    }
});

test('invalid or multi-valued category input cannot become a catalog filter', () => {
    assert.equal(validCategory(''), null);
    assert.equal(validCategory('not-a-category'), null);
    assert.equal(validCategory(['testing', 'security']), null);
    assert.equal(validCategory(null), null);
});

test('category presentation preserves known acronyms', () => {
    assert.equal(categoryLabel('ux'), 'UX');
    assert.equal(categoryLabel('code-quality'), 'Code Quality');
    assert.equal(categoryLabel('ci'), 'CI');
    assert.equal(categoryLabel('api'), 'API');
    assert.equal(categoryLabel('ai-engineering'), 'AI engineering');
    assert.equal(categoryLabel('data-engineering'), 'Data Engineering');
});
