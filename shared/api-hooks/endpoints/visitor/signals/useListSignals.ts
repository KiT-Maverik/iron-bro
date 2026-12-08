import { useQuery } from '@tanstack/react-query';
import type { ListSignals_Input, VisitorListSignals_Output } from '@iron-bro/contracts/api';
import { publicQueryOptions } from '../../../queries/public.js';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '../../../types/query.types.js';

type ListSignals_QueryKey = ReturnType<typeof publicQueryOptions.signals>['queryKey'];
type ListSignals_QueryOptions = UnifiedQueryOptions<
    VisitorListSignals_Output,
    VisitorListSignals_Output,
    ListSignals_QueryKey,
    Error
>;
type ListSignals_QueryResult = UnifiedQueryResult<VisitorListSignals_Output, Error>;

/** Fetch the compact public signal catalog, with a separate cache entry per filter/page. */
export const useListSignals = (input: ListSignals_Input, options: ListSignals_QueryOptions = {}) => {
    const query: ListSignals_QueryResult = useQuery({
        // Older hydrated snapshots may lack the newly introduced count.
        // Recheck those once on mount instead of treating them as fresh for 60 seconds.
        refetchOnMount: (cachedQuery) => (cachedQuery.state.data?.totalCount == null ? 'always' : true),
        ...options,
        ...publicQueryOptions.signals(input),
    });
    return {
        signals: query.data?.signals ?? [],
        nextCursor: query.data?.nextCursor ?? null,
        totalCount: query.data?.totalCount ?? null,
        listSignals: query,
    } as const;
};
