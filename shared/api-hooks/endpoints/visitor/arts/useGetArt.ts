import { useQuery } from '@tanstack/react-query';

import { getArt } from '@art/api';
import type { GetArt_ResponsePayload, Id } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetArt_QueryKey = readonly ['getArt', Id | undefined];

type GetArt_QueryOptions = UnifiedQueryOptions<GetArt_ResponsePayload, GetArt_ResponsePayload, GetArt_QueryKey>;

type GetArt_QueryResult = UnifiedQueryResult<GetArt_ResponsePayload>;

export const useGetArt = (artId?: Id, options: GetArt_QueryOptions = {}) => {
    const query: GetArt_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(artId),
        queryFn: async () => {
            const response = await getArt(artId as Id);
            return response.data;
        },
        queryKey: ['getArt', artId],
    });

    return {
        art: query.data,
        getArt: query,
    } as const;
};
