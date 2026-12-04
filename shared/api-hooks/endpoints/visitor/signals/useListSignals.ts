import { useQuery } from '@tanstack/react-query';
import type { ListSignals_Input, PublicCatalogListSignals_Output } from '@iron-bro/contracts/api';
import { publicQueryOptions } from '../../../queries/public.js';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '../../../types/query.types.js';

type ListSignals_QueryKey = ReturnType<typeof publicQueryOptions.signals>['queryKey'];
type ListSignals_QueryOptions = UnifiedQueryOptions<
    PublicCatalogListSignals_Output,
    PublicCatalogListSignals_Output,
    ListSignals_QueryKey,
    Error
>;
type ListSignals_QueryResult = UnifiedQueryResult<PublicCatalogListSignals_Output, Error>;

/** Fetch the compact public signal catalog, with a separate cache entry per filter/page. */
export const useListSignals = (input: ListSignals_Input, options: ListSignals_QueryOptions = {}) => {
    const query: ListSignals_QueryResult = useQuery({ ...options, ...publicQueryOptions.signals(input) });
    return {
        signals: query.data?.signals ?? [],
        nextCursor: query.data?.nextCursor ?? null,
        totalCount: query.data?.totalCount ?? 0,
        listSignals: query,
    } as const;
};
