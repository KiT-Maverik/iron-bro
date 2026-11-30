import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Arts_Table } from '@tables/restricted';
import type { Filter_Clause } from '@db-types/safe';

import { createWhereClauseFromFilters } from './createWhereClauseFromFilters.utils';

describe('Utils', () => {
    describe('createWhereClauseFromFilters', () => {
        test('returns undefined when no filters provided', () => {
            const mockQuery: Filter_Clause = { filters: undefined };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('returns undefined when filters array is empty', () => {
            const mockQuery: Filter_Clause = { filters: [] };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles equals operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'equals',
                        value: 'Test Art',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles contains operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'contains',
                        value: 'art',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles isEmpty operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'isEmpty',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles startsWith operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'startsWith',
                        value: 'My',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles multiple filters', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'contains',
                        value: 'art',
                    },
                    {
                        field: 'description',
                        operator: 'startsWith',
                        value: 'A',
                    },
                ],
            };
            const fields = { title: Arts_Table.title, description: Arts_Table.description };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles array of values in filter', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'isAnyOf',
                        value: ['Art 1', 'Art 2', 'Art 3'],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('returns undefined when no valid predicates', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'isAnyOf',
                        value: [],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles isNotEmpty operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'isNotEmpty',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles doesNotContain operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'doesNotContain',
                        value: 'test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles doesNotEqual operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'doesNotEqual',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles not operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'not',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles != operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '!=',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles endsWith operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'endsWith',
                        value: 'Art',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles > operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '>',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles after operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'after',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles > operator without value', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '>',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles >= operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '>=',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles onOrAfter operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'onOrAfter',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles >= operator without value', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '>=',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles < operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '<',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles before operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'before',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles < operator without value', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '<',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles <= operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '<=',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles onOrBefore operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'onOrBefore',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles <= operator without value', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '<=',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles isNoneOf operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'isNoneOf',
                        value: ['Art 1', 'Art 2'],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles isNoneOf operator with empty array', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'isNoneOf',
                        value: [],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles between operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'between',
                        value: ['A', 'Z'],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles between operator with single value', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'between',
                        value: ['A'],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles notBetween operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'notBetween',
                        value: ['A', 'Z'],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles notBetween operator with single value', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'notBetween',
                        value: ['A'],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles empty values array in contains operator', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'contains',
                        value: [],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles array with empty strings filtered', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'isAnyOf',
                        value: ['Test', '', 'Art'],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles = operator alias', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: '=',
                        value: 'Test',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles empty array with empty strings filtered', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'contains',
                        value: ['', '', ''],
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.equal(result, undefined);
        });

        test('handles multiple filters with mixed results', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'contains',
                        value: 'test',
                    },
                    {
                        field: 'description',
                        operator: 'isAnyOf',
                        value: [],
                    },
                ],
            };
            const fields = { title: Arts_Table.title, description: Arts_Table.description };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });

        test('handles filter with empty string value', () => {
            const mockQuery: Filter_Clause = {
                filters: [
                    {
                        field: 'title',
                        operator: 'equals',
                        value: '',
                    },
                ],
            };
            const fields = { title: Arts_Table.title };

            const result = createWhereClauseFromFilters(mockQuery, fields);

            assert.ok(result);
        });
    });
});
