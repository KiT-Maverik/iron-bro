import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { signalConstraints } from './signal.constraints.js';
import { signalProposalConstraints } from './signalProposal.constraints.js';
import { SignalCategory_Enum } from '../tables/signal.table.js';

describe('canonical signal taxonomy', () => {
    const categories = signalConstraints.categories.items.enum;

    test('combines agent configuration topics and covers application infrastructure', () => {
        assert.deepEqual(categories, [
            'accessibility',
            'ai-engineering',
            'api',
            'architecture',
            'backend',
            'ci',
            'cloud',
            'code-quality',
            'data-engineering',
            'database',
            'dependencies',
            'documentation',
            'frontend',
            'github',
            'mobile',
            'observability',
            'performance',
            'reliability',
            'security',
            'testing',
            'tooling',
            'types',
            'ux',
            'other',
        ]);
        assert.equal(new Set(categories).size, categories.length);

        const current = new Set<string>(categories);
        for (const old of ['context', 'mcp', 'skills']) {
            assert.equal(current.has(old), false, `Retired category ${old} should not be selectable`);
        }
    });

    test('the Other fallback is available and architectural styles are not categories', () => {
        const categoryValues: readonly string[] = categories;
        assert.equal(categories.length, 24);
        assert.equal(categories.at(-1), 'other');
        for (const architecturalStyle of [
            'microservices',
            'monolith',
            'microfrontends',
            'serverless',
            'modular-monolith',
        ]) {
            assert.equal(categoryValues.includes(architecturalStyle), false);
        }
        assert.deepEqual(signalConstraints.architectureStyles.items.suggestedValues, [
            'agnostic',
            'monolith',
            'modular-monolith',
            'microservices',
            'microfrontends',
            'serverless',
            'event-driven',
            'other',
        ]);
        assert.equal(signalProposalConstraints.architectureStyles, signalConstraints.architectureStyles);
    });

    test('published and proposed signals use the same PostgreSQL category enum', () => {
        assert.deepEqual(SignalCategory_Enum.enumValues, categories);
        assert.equal(signalProposalConstraints.categories, signalConstraints.categories);
    });
});
