import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Arts_Table, Users_Table } from '@tables/restricted';

import { getColumnRef } from './getColumnRef.utils';

describe('Utils', () => {
    describe('getColumnRef', () => {
        test('returns properly quoted column reference with table and column names', () => {
            const result = getColumnRef(Arts_Table.id);
            assert.equal(result, '"arts"."id"');
        });

        test('returns properly quoted reference for different Arts_Table column', () => {
            const result = getColumnRef(Arts_Table.title);
            assert.equal(result, '"arts"."title"');
        });

        test('returns properly quoted reference for different table (Users_Table)', () => {
            const result = getColumnRef(Users_Table.displayName);
            assert.equal(result, '"users"."display_name"');
        });

        test('works with Users_Table id column', () => {
            const result = getColumnRef(Users_Table.id);
            assert.equal(result, '"users"."id"');
        });

        test('properly quotes table name', () => {
            const result = getColumnRef(Arts_Table.authorId);
            assert.match(result, /^"arts"/);
        });

        test('properly quotes column name', () => {
            const result = getColumnRef(Arts_Table.authorId);
            assert.match(result, /"author_id"$/);
        });
    });
});
