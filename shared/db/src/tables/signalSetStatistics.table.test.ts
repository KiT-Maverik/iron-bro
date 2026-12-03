import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';

import { SignalSetStatistics_Table } from './signalSetStatistics.table.js';

test('set delivery statistics is a one-row-per-set nonnegative aggregate', () => {
    const table = getTableConfig(SignalSetStatistics_Table);
    assert.equal(table.name, 'signal_set_statistics');
    assert.deepEqual(
        table.columns.map((column) => column.name),
        ['set_id', 'delivery_count'],
    );
    assert.equal(table.foreignKeys.length, 1);
    assert.equal(table.checks.length, 1);
    assert.equal(SignalSetStatistics_Table.setId.primary, true);
    assert.equal(SignalSetStatistics_Table.deliveryCount.hasDefault, true);
    assert.equal(SignalSetStatistics_Table.deliveryCount.notNull, true);
});
