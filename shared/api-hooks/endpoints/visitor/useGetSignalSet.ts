import { useQuery } from '@tanstack/react-query';
import { getSignalSet } from '@iron-bro/api';

export function useGetSignalSet(id: string) {
    const query = useQuery({
        queryKey: ['signalSets', 'detail', id] as const,
        queryFn: () => getSignalSet({ id }),
    });
    return { set: query.data ?? null, getSignalSet: query } as const;
}
