import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { Books_Table } from './book.table.js';

test('book references one unique, non-null curated set', () => {
    const config = getTableConfig(Books_Table);
    assert.equal(config.name, 'books');
    assert.equal(config.foreignKeys.length, 1);
    assert.equal(Books_Table.signalSetId.notNull, true);
    assert.equal(Books_Table.signalSetId.isUnique, true);
    assert.ok(config.checks.some((check) => check.name === 'books_authors_nonempty'));
    assert.equal(Books_Table.id.hasDefault, true);
    assert.equal(Books_Table.slug.isUnique, true);
    assert.equal(Books_Table.signalSetId.getSQLType(), 'uuid');
});
