import { useQuery } from '@tanstack/react-query';

import { getCurrentUser } from '@art/api';
import type { GetCurrentUser_ResponsePayload } from '@art/contracts';

import { useAuthAccessToken } from '@hooks';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetCurrentUser_QueryKey = readonly ['getCurrentUser'];
type GetCurrentUser_QueryOptions = UnifiedQueryOptions<
    GetCurrentUser_ResponsePayload,
    GetCurrentUser_ResponsePayload,
    GetCurrentUser_QueryKey
>;
type GetCurrentUser_QueryResult = UnifiedQueryResult<GetCurrentUser_ResponsePayload>;

export const useCurrentUser = (options: GetCurrentUser_QueryOptions = {}) => {
    const accessToken = useAuthAccessToken();
    const query: GetCurrentUser_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(accessToken),
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: true,
        },
        queryFn: async () => {
            const response = await getCurrentUser();
            return response.data;
        },
        queryKey: ['getCurrentUser'],
    });

    return {
        currentUser: query.data,
        getCurrentUser: query,
    } as const;
};
