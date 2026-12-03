import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import {
    signalConstraints, signalCategoryValues, signalAreaValues,
    SignalCategoryCode, signalCategoryCodeByCategory, signalCategoryCodeValues, formatSignalCode,
} from './signal.constraints.js';
import { signalProposalConstraints } from './signalProposal.constraints.js';
import { SignalArea_Enum, SignalCategory_Enum, Signals_Table } from '../tables/signal.table.js';
import { SignalProposals_Table } from '../tables/signalProposal.table.js';

describe('canonical signal taxonomy', () => {
    test('has 13 distinct problem categories and 23 independent review areas', () => {
        assert.equal(signalCategoryValues.length, 13);
        assert.equal(signalAreaValues.length, 23);
        assert.equal(new Set(signalCategoryValues).size, 13);
        assert.equal(new Set(signalAreaValues).size, 23);
        assert.ok(signalCategoryValues.includes('ai-engineering'));
        assert.ok(signalCategoryValues.includes('code-quality'));
        assert.ok(signalAreaValues.includes('types'));
        assert.ok(signalAreaValues.includes('mcp'));
        assert.ok(signalAreaValues.includes('agent-skills'));
        assert.ok(!signalCategoryValues.some((value) => new Set<string>(signalAreaValues).has(value)));
    });

    test('codes are a separate strict three-letter enum with one mapping per category', () => {
        assert.deepEqual(Object.values(SignalCategoryCode), [
            'AIE',
            'ARC',
            'CDQ',
            'MNT',
            'CRS',
            'SEC',
            'PRF',
            'RLB',
            'TST',
            'ALY',
            'UXP',
            'OBS',
            'EFC',
        ]);
        assert.deepEqual(Object.keys(signalCategoryCodeByCategory).sort(), [...signalCategoryValues].sort());
        assert.equal(new Set(Object.values(signalCategoryCodeByCategory)).size, 13);
        for (const code of Object.values(SignalCategoryCode)) assert.match(code, /^[A-Z]{3}$/);
        assert.equal(signalCategoryCodeByCategory['ai-engineering'], 'AIE');
        assert.equal(signalCategoryCodeByCategory.performance, 'PRF');
        assert.equal(signalCategoryCodeByCategory.accessibility, 'ALY');
        assert.equal(signalCategoryCodeByCategory['user-experience'], 'UXP');
        assert.equal(signalCategoryCodeByCategory.correctness, 'CRS');
        assert.equal(signalCategoryCodeByCategory.reliability, 'RLB');
        assert.equal(signalCategoryCodeByCategory['engineering-efficiency'], 'EFC');
        assert.equal(signalCategoryCodeByCategory['code-quality'], 'CDQ');
    });

    test('database category and area enums match the only taxonomy source', () => {
        assert.deepEqual(SignalCategory_Enum.enumValues, signalCategoryCodeValues);
        assert.equal(formatSignalCode(SignalCategoryCode.ARC, 1), 'ARC-001');
        assert.equal(formatSignalCode(SignalCategoryCode.ARC, 1000), 'ARC-1000');
        assert.throws(() => formatSignalCode(SignalCategoryCode.SEC, 0), RangeError);
        assert.deepEqual(SignalArea_Enum.enumValues, signalAreaValues);
        assert.equal(signalProposalConstraints.category, signalConstraints.category);
        assert.equal(signalProposalConstraints.areas, signalConstraints.areas);
        for (const table of [Signals_Table, SignalProposals_Table]) {
            const config = getTableConfig(table);
            assert.ok(config.columns.some((column) => column.name === 'category' && column.notNull));
            assert.ok(config.columns.some((column) => column.name === 'areas' && column.notNull));
            assert.ok(!config.columns.some((column) => column.name === 'categories'));
            assert.ok(config.checks.some((entry) => entry.name.endsWith('_areas_nonempty')));
            assert.ok(config.checks.some((entry) => entry.name.endsWith('_cross_cutting_exclusive')));
        }
    });

    test('architecture styles are still an independent optional facet', () => {
        assert.deepEqual(signalConstraints.architectureStyles.items.suggestedValues, [
            'agnostic', 'monolith', 'modular-monolith', 'microservices',
            'microfrontends', 'serverless', 'event-driven', 'other',
        ]);
        assert.equal(signalProposalConstraints.architectureStyles, signalConstraints.architectureStyles);
    });
});
