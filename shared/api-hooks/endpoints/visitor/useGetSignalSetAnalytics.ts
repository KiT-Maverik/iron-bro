import { useQuery } from '@tanstack/react-query';
import { getSignalSetAnalytics } from '@iron-bro/api';

export function useGetSignalSetAnalytics(id: string) {
    const query = useQuery({
        queryKey: ['signalSets', 'analytics', id] as const,
        queryFn: () => getSignalSetAnalytics({ id }),
        staleTime: 60_000,
    });
    return { analytics: query.data ?? null, getSignalSetAnalytics: query } as const;
}
