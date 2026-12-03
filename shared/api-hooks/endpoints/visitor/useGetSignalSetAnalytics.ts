import { useQuery } from '@tanstack/react-query';
import { publicQueryOptions } from '../../queries/public.js';

export function useGetSignalSetAnalytics(id: string) {
    const query = useQuery(publicQueryOptions.setAnalytics(id));
    return { analytics: query.data ?? null, getSignalSetAnalytics: query } as const;
}
