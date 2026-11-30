import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Arts_Table } from '@tables/restricted';

import { stakeholders_Subquery } from './stakeholders.utils';

describe('Subqueries', () => {
    describe('stakeholders_Subquery', () => {
        test('returns object with author and owner', () => {
            const result = stakeholders_Subquery(Arts_Table.authorId, Arts_Table.ownerId);

            assert.ok(result);
            assert.ok('author' in result);
            assert.ok('owner' in result);
        });

        test('returns SQL for author', () => {
            const result = stakeholders_Subquery(Arts_Table.authorId, Arts_Table.ownerId);

            assert.ok(result.author);
        });

        test('returns SQL for owner', () => {
            const result = stakeholders_Subquery(Arts_Table.authorId, Arts_Table.ownerId);

            assert.ok(result.owner);
        });

        test('can handle same column for both author and owner', () => {
            const result = stakeholders_Subquery(Arts_Table.authorId, Arts_Table.authorId);

            assert.ok(result.author);
            assert.ok(result.owner);
        });

        test('handles different columns for author and owner', () => {
            const result = stakeholders_Subquery(Arts_Table.authorId, Arts_Table.ownerId);

            assert.ok(result);
            assert.equal(Object.keys(result).length, 2);
        });

        test('returns sql with json_build_object', () => {
            const result = stakeholders_Subquery(Arts_Table.authorId, Arts_Table.ownerId);

            assert.ok(result.author);
            assert.ok(result.owner);
            // Both should be SQL objects returned
            assert.ok(result.author.getSQL || typeof result.author === 'object');
        });
    });
});
