import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { signalConstraints } from './signal.constraints.js';
import { signalProposalConstraints } from './signalProposal.constraints.js';
import { SignalCategory_Enum } from '../tables/signal.table.js';

describe('canonical signal taxonomy', () => {
    const categories = signalConstraints.categories.items.enum;

    test('combines agent configuration topics and covers application infrastructure', () => {
        assert.deepEqual(categories, [
            'ai-engineering',
            'api',
            'architecture',
            'backend',
            'ci',
            'cloud',
            'database',
            'dependencies',
            'documentation',
            'frontend',
            'github',
            'security',
            'testing',
            'tooling',
            'types',
        ]);
        assert.equal(new Set(categories).size, categories.length);

        const current = new Set<string>(categories);
        for (const old of ['context', 'mcp', 'skills']) {
            assert.equal(current.has(old), false, `Retired category ${old} should not be selectable`);
        }
    });

    test('published and proposed signals use the same PostgreSQL category enum', () => {
        assert.deepEqual(SignalCategory_Enum.enumValues, categories);
        assert.equal(signalProposalConstraints.categories, signalConstraints.categories);
    });
});
