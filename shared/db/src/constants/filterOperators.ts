import type {
    BulkFilterOperator,
    DateFilterOperator,
    FilterOperator,
    NumberFilterOperator,
    RangeFilterOperator,
    StringFilterOperator,
} from '@db-types/safe';

export const stringFilterOperators = [
    'contains',
    'doesNotContain',
    'equals',
    'doesNotEqual',
    'startsWith',
    'endsWith',
    'isEmpty',
    'isNotEmpty',
    'isAnyOf',
] as const satisfies readonly StringFilterOperator[];

export const numberFilterOperators = [
    '=',
    '!=',
    '>',
    '>=',
    '<',
    '<=',
    'isEmpty',
    'isNotEmpty',
    'isAnyOf',
] as const satisfies readonly NumberFilterOperator[];

export const bulkFilterOperators = ['isAnyOf', 'isNoneOf'] as const satisfies readonly BulkFilterOperator[];

export const dateFilterOperators = [
    'is',
    'not',
    'after',
    'onOrAfter',
    'before',
    'onOrBefore',
    'isEmpty',
    'isNotEmpty',
] as const satisfies readonly DateFilterOperator[];

export const rangeFilterOperators = ['between', 'notBetween'] as const satisfies readonly RangeFilterOperator[];

export const filterOperators = {
    string: stringFilterOperators,
    number: numberFilterOperators,
    bulk: bulkFilterOperators,
    date: dateFilterOperators,
    range: rangeFilterOperators,
} as const;

export const allFilterOperators = [
    ...stringFilterOperators,
    ...numberFilterOperators,
    ...bulkFilterOperators,
    ...dateFilterOperators,
    ...rangeFilterOperators,
] as const satisfies readonly FilterOperator[];
