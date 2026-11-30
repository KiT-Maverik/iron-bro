import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Arts_Table } from '@tables/restricted';

import { loggerDisplayNames_Subquery } from './loggerDisplayNames.utils';

describe('Subqueries', () => {
    describe('loggerDisplayNames_Subquery', () => {
        test('returns object with createdBy and modifiedBy', () => {
            const result = loggerDisplayNames_Subquery(Arts_Table.createdById, Arts_Table.modifiedById);

            assert.ok(result);
            assert.ok('createdBy' in result);
            assert.ok('modifiedBy' in result);
        });

        test('returns SQL for createdBy', () => {
            const result = loggerDisplayNames_Subquery(Arts_Table.createdById, Arts_Table.modifiedById);

            assert.ok(result.createdBy);
        });

        test('returns SQL for modifiedBy', () => {
            const result = loggerDisplayNames_Subquery(Arts_Table.createdById, Arts_Table.modifiedById);

            assert.ok(result.modifiedBy);
        });

        test('can handle same column for both created and modified', () => {
            const result = loggerDisplayNames_Subquery(Arts_Table.createdById, Arts_Table.createdById);

            assert.ok(result.createdBy);
            assert.ok(result.modifiedBy);
        });

        test('handles different columns for created and modified', () => {
            const result = loggerDisplayNames_Subquery(Arts_Table.createdById, Arts_Table.modifiedById);

            assert.ok(result);
            assert.equal(Object.keys(result).length, 2);
        });
    });
});
