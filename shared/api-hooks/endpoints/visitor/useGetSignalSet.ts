import { useQuery } from '@tanstack/react-query';
import { publicQueryOptions } from '../../queries/public.js';

export function useGetSignalSet(id: string) {
    const query = useQuery(publicQueryOptions.set(id));
    return { set: query.data ?? null, getSignalSet: query } as const;
}
