import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { Books_Table } from './book.table.js';

test('books contain only a title, required web URL, UUID and unique UUID set reference', () => {
    const config = getTableConfig(Books_Table);
    assert.equal(config.name, 'books');
    assert.deepEqual(
        config.columns.map((column) => column.name).sort(),
        ['id', 'signal_set_id', 'title', 'url'],
    );
    assert.equal(config.foreignKeys.length, 1);
    assert.equal(Books_Table.signalSetId.notNull, true);
    assert.equal(Books_Table.signalSetId.isUnique, true);
    assert.equal(Books_Table.signalSetId.getSQLType(), 'uuid');
    assert.equal(Books_Table.url.notNull, true);
    assert.equal(Books_Table.id.hasDefault, true);
    assert.ok(config.checks.some((check) => check.name === 'books_title_nonempty'));
    assert.ok(config.checks.some((check) => check.name === 'books_url_nonempty'));
    assert.ok(config.checks.some((check) => check.name === 'books_url_http'));
});
