import { useQuery } from '@tanstack/react-query';
import { listSignalSets } from '@iron-bro/api';
import type { ListSignalSets_Output } from '@iron-bro/contracts/api';
import type { UnifiedQueryOptions } from '../../types/query.types.js';

const key = ['listSignalSets'] as const;
type QueryOptions = UnifiedQueryOptions<ListSignalSets_Output, ListSignalSets_Output, typeof key, Error>;

/** Public identity-only set list, cached independently from signal pages. */
export const useListSignalSets = (options: QueryOptions = {}) => {
    const query = useQuery({ ...options, queryKey: key, queryFn: () => listSignalSets() });
    return { sets: query.data?.sets ?? [], listSignalSets: query } as const;
};
