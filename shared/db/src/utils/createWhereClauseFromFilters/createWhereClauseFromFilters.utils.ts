import {
    and,
    eq,
    gt,
    gte,
    inArray,
    isNotNull,
    isNull,
    like,
    lt,
    lte,
    ne,
    notInArray,
    notLike,
    or,
    type SQL,
    type SQLWrapper,
} from 'drizzle-orm';

import type { Filter, Filter_Clause, FilterValue } from '@db-types/safe';

type FilterItemFromClause<TClause extends Filter_Clause> = NonNullable<TClause['filters']>[number];

type FilterFieldFromClause<TClause extends Filter_Clause> = FilterItemFromClause<TClause>['field'];

type FilterFieldsMap<TClause extends Filter_Clause> = Record<FilterFieldFromClause<TClause>, SQLWrapper>;

const normalizeFilterValues = (value: FilterValue | undefined): string[] => {
    if (Array.isArray(value)) {
        return value.filter((item) => item.length > 0);
    }

    return value ? [value] : [];
};

const combinePredicates = (predicates: SQL[], operator: 'and' | 'or'): SQL | undefined => {
    if (predicates.length === 0) {
        return undefined;
    }

    if (predicates.length === 1) {
        return predicates[0];
    }

    return operator === 'and' ? and(...predicates) : or(...predicates);
};

const createFilterPredicate = (field: SQLWrapper, filter: Filter): SQL | undefined => {
    const fieldSql = field.getSQL();

    const values = normalizeFilterValues(filter.value);

    switch (filter.operator) {
        case 'isEmpty':
            return or(eq(fieldSql, ''), isNull(fieldSql));

        case 'isNotEmpty':
            return and(ne(fieldSql, ''), isNotNull(fieldSql));

        case 'contains':
            return combinePredicates(
                values.map((value) => like(fieldSql, `%${value}%`)),
                'or',
            );

        case 'doesNotContain':
            return combinePredicates(
                values.map((value) => notLike(fieldSql, `%${value}%`)),
                'and',
            );

        case 'equals':
        case 'is':
        case '=':
            return combinePredicates(
                values.map((value) => eq(fieldSql, value)),
                'or',
            );

        case 'doesNotEqual':
        case 'not':
        case '!=':
            return combinePredicates(
                values.map((value) => ne(fieldSql, value)),
                'and',
            );

        case 'startsWith':
            return combinePredicates(
                values.map((value) => like(fieldSql, `${value}%`)),
                'or',
            );

        case 'endsWith':
            return combinePredicates(
                values.map((value) => like(fieldSql, `%${value}`)),
                'or',
            );

        case '>':
        case 'after':
            return values[0] ? gt(fieldSql, values[0]) : undefined;

        case '>=':
        case 'onOrAfter':
            return values[0] ? gte(fieldSql, values[0]) : undefined;

        case '<':
        case 'before':
            return values[0] ? lt(fieldSql, values[0]) : undefined;

        case '<=':
        case 'onOrBefore':
            return values[0] ? lte(fieldSql, values[0]) : undefined;

        case 'isAnyOf':
            return values.length > 0 ? inArray(fieldSql, values) : undefined;

        case 'isNoneOf':
            return values.length > 0 ? notInArray(fieldSql, values) : undefined;

        case 'between':
            return values.length >= 2 ? and(gte(fieldSql, values[0]), lte(fieldSql, values[1])) : undefined;

        case 'notBetween':
            return values.length >= 2 ? or(lt(fieldSql, values[0]), gt(fieldSql, values[1])) : undefined;

        default:
            return undefined;
    }
};

export const createWhereClauseFromFilters = <const TClause extends Filter_Clause>(
    query: TClause,
    fields: FilterFieldsMap<NoInfer<TClause>>,
): SQL | undefined => {
    if (!query.filters?.length) {
        return undefined;
    }

    const predicates = query.filters.flatMap((filter) => {
        const field = fields[filter.field as FilterFieldFromClause<TClause>];

        const predicate = createFilterPredicate(field, filter);

        return predicate ? [predicate] : [];
    });

    return and(...predicates);
};
