import { useQuery } from '@tanstack/react-query';
import type { ListSignalSets_Input, ListSignalSets_Output } from '@iron-bro/contracts/api';
import { publicQueryOptions } from '../../queries/public.js';
import type { UnifiedQueryOptions } from '../../types/query.types.js';

type QueryKey = ReturnType<typeof publicQueryOptions.sets>['queryKey'];
type QueryOptions = UnifiedQueryOptions<ListSignalSets_Output, ListSignalSets_Output, QueryKey, Error>;

/** Page-aware cache keys keep directory navigation and SSR hydration in sync. */
export const useListSignalSets = (options: QueryOptions = {}, input: ListSignalSets_Input = {}) => {
    const query = useQuery({ ...publicQueryOptions.sets(undefined, input), ...options });
    return {
        sets: query.data?.sets ?? [],
        totalCount: query.data?.totalCount ?? null,
        listSignalSets: query,
    } as const;
};
