import { useQuery } from '@tanstack/react-query';

import { getProposition } from '@art/api';
import type { GetProposition_ResponsePayload, Id } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetProposition_QueryKey = readonly ['getProposition', Id | undefined];
type GetProposition_QueryOptions = UnifiedQueryOptions<
    GetProposition_ResponsePayload,
    GetProposition_ResponsePayload,
    GetProposition_QueryKey
>;
type GetProposition_QueryResult = UnifiedQueryResult<GetProposition_ResponsePayload>;

export const useGetProposition = (propositionId?: Id, options: GetProposition_QueryOptions = {}) => {
    const query: GetProposition_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(propositionId),
        queryFn: async () => {
            const response = await getProposition(propositionId as Id);
            return response.data;
        },
        queryKey: ['getProposition', propositionId],
    });

    return {
        proposition: query.data,
        getProposition: query,
    } as const;
};
