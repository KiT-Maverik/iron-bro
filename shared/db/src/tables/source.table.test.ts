import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { Sources_Table } from './source.table.js';
import { SignalSets_Table } from './signalSet.table.js';

test('sources are a single canonical book/article/repository entity with only the agreed fields', () => {
    const config = getTableConfig(Sources_Table);
    assert.equal(config.name, 'sources');
    assert.deepEqual(config.columns.map((column) => column.name).sort(), [
        'affiliations',
        'id',
        'last_reviewed_commit_sha',
        'title',
        'type',
        'url',
    ]);
    assert.ok(config.checks.some((check) => check.name === 'sources_type_valid'));
    assert.ok(config.checks.some((check) => check.name === 'sources_url_valid'));
    assert.ok(config.checks.some((check) => check.name === 'sources_commit_repository_only'));
    assert.equal(Sources_Table.affiliations.notNull, true);
    assert.equal(Sources_Table.id.hasDefault, true);
    assert.equal(SignalSets_Table.sourceId.getSQLType(), 'uuid');
    assert.equal(getTableConfig(SignalSets_Table).foreignKeys.length, 1);
});
