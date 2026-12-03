import { useQuery } from '@tanstack/react-query';

import { listSignals } from '@iron-bro/api';
import { ListSignals_Input_Schema } from '@iron-bro/contracts/api';
import type { ListSignals_Input, ListSignals_Output } from '@iron-bro/contracts/api';

import { signalQueryKeys } from '../../../types/query.types.js';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '../../../types/query.types.js';

type ListSignals_QueryKey = ReturnType<typeof signalQueryKeys.list>;
type ListSignals_QueryOptions = UnifiedQueryOptions<
    ListSignals_Output,
    ListSignals_Output,
    ListSignals_QueryKey,
    Error
>;
type ListSignals_QueryResult = UnifiedQueryResult<ListSignals_Output, Error>;

/** Fetch the compact public signal catalog, with a separate cache entry per filter/page. */
export const useListSignals = (input: ListSignals_Input, options: ListSignals_QueryOptions = {}) => {
    const normalizedInput = ListSignals_Input_Schema.parse(input);
    const query: ListSignals_QueryResult = useQuery({
        ...options,
        queryKey: signalQueryKeys.list(
            normalizedInput.category,
            normalizedInput.limit,
            normalizedInput.cursor ?? null,
            normalizedInput.setId,
            normalizedInput.area,
        ),
        queryFn: () => listSignals(normalizedInput),
    });

    return {
        signals: query.data?.signals ?? [],
        nextCursor: query.data?.nextCursor ?? null,
        listSignals: query,
    } as const;
};
