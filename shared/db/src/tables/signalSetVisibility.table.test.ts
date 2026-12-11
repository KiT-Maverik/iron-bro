import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { SignalSets_Table } from './signalSet.table.js';
import { SignalSetMembers_Table } from './signalSetMember.table.js';

test('one canonical Signal Set table carries visibility and editorial type independently', () => {
    const sets = getTableConfig(SignalSets_Table);
    const names = sets.columns.map((column) => column.name);
    assert.equal(sets.name, 'signal_sets');
    for (const column of ['owner_user_id', 'type', 'visibility', 'revision', 'slug', 'name']) {
        assert.ok(names.includes(column), column + ' must be present');
    }
    for (const constraint of [
        'signal_sets_type_valid',
        'signal_sets_visibility_valid',
        'signal_sets_private_owner_valid',
        'signal_sets_owned_community_valid',
        'signal_sets_revision_positive',
    ]) {
        assert.ok(
            sets.checks.some((check) => check.name === constraint),
            constraint + ' must be enforced',
        );
    }
    assert.ok(sets.indexes.some((index) => index.config.name === 'signal_sets_owned_name_uq'));
    assert.equal(SignalSets_Table.visibility.notNull, true);
    assert.equal(SignalSets_Table.type.notNull, true);
});

test('one canonical signal set membership table uses typed foreign keys', () => {
    const members = getTableConfig(SignalSetMembers_Table);
    assert.equal(members.name, 'signal_set_members');
    assert.deepEqual(
        members.columns.map((column) => column.name),
        ['set_id', 'signal_id'],
    );
    assert.equal(members.foreignKeys.length, 2);
});
