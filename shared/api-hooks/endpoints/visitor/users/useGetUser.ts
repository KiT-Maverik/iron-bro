import { useQuery } from '@tanstack/react-query';

import { getUser } from '@art/api';
import type { GetUser_ResponsePayload, Id } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetUser_QueryKey = readonly ['getUser', Id | undefined];
type GetUser_QueryOptions = UnifiedQueryOptions<GetUser_ResponsePayload, GetUser_ResponsePayload, GetUser_QueryKey>;
type GetUser_QueryResult = UnifiedQueryResult<GetUser_ResponsePayload>;

export const useGetUser = (userId?: Id, options: GetUser_QueryOptions = {}) => {
    const query: GetUser_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(userId),
        queryFn: async () => {
            const response = await getUser(userId as Id);
            return response.data;
        },
        queryKey: ['getUser', userId],
    });

    return {
        user: query.data,
        getUser: query,
    } as const;
};
