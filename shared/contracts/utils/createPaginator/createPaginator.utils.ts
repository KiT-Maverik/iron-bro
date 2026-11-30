import { paginatorOptions } from '@art/db/safe';
import type {
    EntitiesQty_Projection,
    Paginator_QueryParams_Parsed,
} from '@art/db/safe/types';

import type { Paginator_MuiGrid} from '@common';
import { paginator_QueryParams } from '@common';

const createClause = (input: unknown) => {
    const { data, success } = paginator_QueryParams.safeParse(input);

    if (success) return data;

    return paginatorOptions.defaults;
};

const createView = ({
                        limit = paginatorOptions.defaults.limit,
                        offset = paginatorOptions.defaults.offset
}: Paginator_QueryParams_Parsed): Paginator_MuiGrid => {
    return {
        page: Math.floor(offset / limit) + 1,
        pageSize: limit,
    };
};

const resolveTotal = (entities: readonly EntitiesQty_Projection[]) => entities[0]?.entitiesQty ?? 0;

export const paginator = {
    createClause,
    createView,
    resolveTotal,
}
