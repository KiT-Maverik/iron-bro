import { useQuery } from '@tanstack/react-query';
import type { ListSignalSets_Output } from '@iron-bro/contracts/api';
import { publicQueryOptions } from '../../queries/public.js';
import type { UnifiedQueryOptions } from '../../types/query.types.js';

type QueryKey = ReturnType<typeof publicQueryOptions.sets>['queryKey'];
type QueryOptions = UnifiedQueryOptions<ListSignalSets_Output, ListSignalSets_Output, QueryKey, Error>;

/** Public identity-only set list, cached independently from signal pages. */
export const useListSignalSets = (options: QueryOptions = {}) => {
    const query = useQuery({ ...options, ...publicQueryOptions.sets() });
    return { sets: query.data?.sets ?? [], listSignalSets: query } as const;
};
