import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { Sources_Table } from './source.table.js';
import { Signals_Table } from './signal.table.js';
import { SignalSets_Table } from './signalSet.table.js';
import { SignalSetMembers_Table } from './signalSetMember.table.js';

test('published signals and signal sets each have a mandatory unique slug', () => {
    for (const [table, slugCheck] of [
        [Signals_Table, 'signals_slug_format'],
        [SignalSets_Table, 'signal_sets_slug_format'],
    ] as const) {
        assert.equal(table.slug.notNull, true);
        assert.equal(table.slug.isUnique, true);
        assert.ok(getTableConfig(table).checks.some((check) => check.name === slugCheck));
    }
    assert.equal(Signals_Table.id.hasDefault, true);
    assert.equal(SignalSets_Table.id.hasDefault, true);
    assert.equal(Sources_Table.id.hasDefault, true);
});

test('signal membership is a many-to-many FK relation with a composite primary key', () => {
    const config = getTableConfig(SignalSetMembers_Table);
    assert.equal(config.foreignKeys.length, 2);
    assert.equal(config.primaryKeys.length, 1);
    assert.equal(SignalSetMembers_Table.setId.getSQLType(), 'uuid');
    assert.equal(SignalSetMembers_Table.signalId.getSQLType(), 'uuid');
    assert.equal(SignalSetMembers_Table.setId.notNull, true);
    assert.equal(SignalSetMembers_Table.signalId.notNull, true);
});
