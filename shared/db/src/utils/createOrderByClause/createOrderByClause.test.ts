import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Arts_Table } from '@tables/restricted';
import type { OrderBy_Clause } from '@db-types/safe';

import { createOrderByClause } from './createOrderByClause.utils';

describe('Utils', () => {
    describe('createOrderByClause', () => {
        test('returns default field ascending when sortBy is not provided', () => {
            const mockQuery: OrderBy_Clause = { sortBy: undefined, sortDirection: 'ASC' };
            const shape = { title: Arts_Table.title, description: Arts_Table.description };
            const defaultField = Arts_Table.id;

            const result = createOrderByClause(mockQuery, shape, defaultField);

            assert.ok(result.orderByClause);
            assert.equal(result.orderByClause.length, 1);
        });

        test('returns selected field ascending when sortDirection is ASC', () => {
            const mockQuery: OrderBy_Clause = { sortBy: 'title', sortDirection: 'ASC' };
            const shape = { title: Arts_Table.title, description: Arts_Table.description };
            const defaultField = Arts_Table.id;

            const result = createOrderByClause(mockQuery, shape, defaultField);

            assert.ok(result.orderByClause);
            assert.equal(result.orderByClause.length, 2);
        });

        test('returns selected field descending when sortDirection is DESC', () => {
            const mockQuery: OrderBy_Clause = { sortBy: 'title', sortDirection: 'DESC' };
            const shape = { title: Arts_Table.title, description: Arts_Table.description };
            const defaultField = Arts_Table.id;

            const result = createOrderByClause(mockQuery, shape, defaultField);

            assert.ok(result.orderByClause);
            assert.equal(result.orderByClause.length, 2);
        });

        test('always includes default field as secondary sort', () => {
            const mockQuery: OrderBy_Clause = { sortBy: 'description', sortDirection: 'ASC' };
            const shape = { title: Arts_Table.title, description: Arts_Table.description };
            const defaultField = Arts_Table.id;

            const result = createOrderByClause(mockQuery, shape, defaultField);

            assert.equal(result.orderByClause.length, 2);
        });

        test('returns proper structure', () => {
            const mockQuery: OrderBy_Clause = { sortBy: 'title', sortDirection: 'ASC' };
            const shape = { title: Arts_Table.title };
            const defaultField = Arts_Table.id;

            const result = createOrderByClause(mockQuery, shape, defaultField);

            assert.ok('orderByClause' in result);
            assert.ok(Array.isArray(result.orderByClause));
        });
    });
});
