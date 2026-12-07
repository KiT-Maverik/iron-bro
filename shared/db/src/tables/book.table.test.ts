import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { Books_Table } from './book.table.js';
import { SignalBooks_Table } from './signalBook.table.js';

test('books keep only an ID, title, required URL and unique curated set reference', () => {
    const config = getTableConfig(Books_Table);
    assert.equal(config.name, 'books');
    assert.deepEqual(config.columns.map((column) => column.name).sort(), ['id', 'signal_set_id', 'title', 'url']);
    assert.equal(config.foreignKeys.length, 1);
    assert.equal(Books_Table.signalSetId.notNull, true);
    assert.equal(Books_Table.signalSetId.isUnique, true);
    assert.equal(Books_Table.url.notNull, true);
    assert.equal(Books_Table.id.hasDefault, true);
    assert.ok(config.checks.some((check) => check.name === 'books_title_nonempty'));
    assert.ok(config.checks.some((check) => check.name === 'books_url_nonempty'));
    assert.ok(config.checks.some((check) => check.name === 'books_url_http'));
});

test('book attribution uses two foreign keys and a composite key', () => {
    const config = getTableConfig(SignalBooks_Table);
    assert.equal(config.name, 'signal_books');
    assert.equal(config.foreignKeys.length, 2);
    assert.equal(config.primaryKeys.length, 1);
    assert.deepEqual(
        config.primaryKeys[0].columns.map((column) => column.name),
        ['book_id', 'signal_id'],
    );
    assert.ok(config.indexes.some((index) => index.config.name === 'signal_books_signal_id_idx'));
    assert.ok(config.checks.some((check) => check.name === 'signal_books_relationship_valid'));
});
