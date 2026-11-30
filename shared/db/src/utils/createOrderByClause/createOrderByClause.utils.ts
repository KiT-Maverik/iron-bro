import { asc, desc, type SQL, type SQLWrapper } from 'drizzle-orm';

import type { OrderBy_Clause } from '@db-types/safe';

type SortableField<TQuery extends OrderBy_Clause> = NonNullable<TQuery['sortBy']>;

type OrderByShape<TQuery extends OrderBy_Clause> = Record<SortableField<TQuery>, SQLWrapper>;

export const createOrderByClause = <TQuery extends OrderBy_Clause>(
    query: TQuery,
    shape: OrderByShape<NoInfer<TQuery>>,
    defaultField: SQLWrapper,
): {
    orderByClause: SQL[];
} => {
    if (!query.sortBy) {
        return {
            orderByClause: [asc(defaultField)],
        };
    }

    const field = shape[query.sortBy as SortableField<TQuery>];

    return {
        orderByClause: [query.sortDirection === 'DESC' ? desc(field) : asc(field), asc(defaultField)],
    };
};
