import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import {
    signalConstraints,
    signalAreaValues,
    SignalCategoryCode,
    signalCategoryCodeValues,
    signalCategoryLabels,
    formatSignalCode,
    parseSignalCode,
} from './signal.constraints.js';
import { signalProposalConstraints } from './signalProposal.constraints.js';
import { SignalArea_Enum, SignalCategory_Enum, Signals_Table } from '../tables/signal.table.js';
import { SignalProposals_Table } from '../tables/signalProposal.table.js';
import { SignalSets_Table } from '../tables/signalSet.table.js';
import { SignalSetMembers_Table } from '../tables/signalSetMember.table.js';
import { ReviewChecks_Table } from '../tables/reviewCheck.table.js';
import { SignalStatistics_Table } from '../tables/signalStatistics.table.js';

describe('canonical signal taxonomy', () => {
    test('has 13 canonical category codes and 23 independent review areas', () => {
        assert.equal(signalCategoryCodeValues.length, 13);
        assert.equal(signalAreaValues.length, 23);
        assert.equal(new Set(signalCategoryCodeValues).size, 13);
        assert.equal(new Set(signalAreaValues).size, 23);
        assert.ok(signalCategoryCodeValues.includes('AIE'));
        assert.ok(signalCategoryCodeValues.includes('CDQ'));
        assert.ok(signalAreaValues.includes('types'));
        assert.ok(signalAreaValues.includes('mcp'));
        assert.ok(signalAreaValues.includes('agent-skills'));
        assert.ok(!signalCategoryCodeValues.some((value) => new Set<string>(signalAreaValues).has(value)));
    });

    test('category codes are the only persisted taxonomy and have labels', () => {
        assert.deepEqual(Object.values(SignalCategoryCode), [
            'AIE',
            'ALY',
            'ARC',
            'CDQ',
            'CRS',
            'EFC',
            'MNT',
            'OBS',
            'PRF',
            'RLB',
            'SEC',
            'TST',
            'UXP',
        ]);
        assert.deepEqual(signalCategoryCodeValues, Object.values(SignalCategoryCode));
        assert.deepEqual(signalCategoryCodeValues, [...signalCategoryCodeValues].sort());
        assert.deepEqual(Object.keys(signalCategoryLabels).sort(), [...signalCategoryCodeValues].sort());
        assert.ok(Object.values(signalCategoryLabels).every((label) => label.length > 2));
        for (const code of signalCategoryCodeValues) assert.match(code, /^[A-Z]{3}$/);
    });

    test('database category and area enums match the only taxonomy source', () => {
        assert.deepEqual(SignalCategory_Enum.enumValues, signalCategoryCodeValues);
        assert.equal(formatSignalCode(SignalCategoryCode.ARC, 1), 'ARC-001');
        assert.deepEqual(parseSignalCode('ARC-001'), { category: 'ARC', index: 1 });
        assert.deepEqual(parseSignalCode('ARC-1'), { category: 'ARC', index: 1 });
        assert.deepEqual(parseSignalCode('ARC-010'), { category: 'ARC', index: 10 });
        assert.deepEqual(parseSignalCode('ARC-1000'), { category: 'ARC', index: 1000 });
        for (const bad of ['ARC-000', 'ARC-0', 'ARC--001', 'ZZZ-001', 'arc-001', 'ARC-2147483648']) {
            assert.equal(parseSignalCode(bad), null, bad);
        }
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

    test('signal identity and references are UUIDs, with a separate category-local integer index', () => {
        assert.equal(Signals_Table.id.getSQLType(), 'uuid');
        assert.equal(Signals_Table.index.getSQLType(), 'integer');
        assert.equal(Signals_Table.category.getSQLType(), 'signal_primary_category');
        assert.equal(SignalProposals_Table.approvedSignalId.getSQLType(), 'uuid');
        assert.equal(ReviewChecks_Table.signalId.getSQLType(), 'uuid');
        assert.equal(SignalStatistics_Table.signalId.getSQLType(), 'uuid');
        assert.equal(SignalSets_Table.id.getSQLType(), 'uuid');
        assert.equal(SignalSets_Table.slug.isUnique, true);
        assert.equal(SignalSetMembers_Table.setId.getSQLType(), 'uuid');
        assert.equal(SignalSetMembers_Table.signalId.getSQLType(), 'uuid');
    });

    test('architecture styles are still an independent optional facet', () => {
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
});
