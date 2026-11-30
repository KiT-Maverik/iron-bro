import { useQuery } from '@tanstack/react-query';

import { getCurrentUserProductLikes } from '@art/api';
import type { GetCurrentUserProductLikes_ResponsePayload } from '@art/contracts';

import { useAuthAccessToken } from '@hooks';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetCurrentUserProductLikes_QueryKey = readonly ['getCurrentUserProductLikes'];
type GetCurrentUserProductLikes_QueryOptions = UnifiedQueryOptions<
    GetCurrentUserProductLikes_ResponsePayload,
    GetCurrentUserProductLikes_ResponsePayload,
    GetCurrentUserProductLikes_QueryKey
>;
type GetCurrentUserProductLikes_QueryResult = UnifiedQueryResult<GetCurrentUserProductLikes_ResponsePayload>;

export const useGetCurrentUserProductLikes = (options: GetCurrentUserProductLikes_QueryOptions = {}) => {
    const accessToken = useAuthAccessToken();
    const query: GetCurrentUserProductLikes_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(accessToken),
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: true,
        },
        queryFn: async () => {
            const response = await getCurrentUserProductLikes();
            return response.data;
        },
        queryKey: ['getCurrentUserProductLikes'],
    });

    return {
        getCurrentUserProductLikes: query,
        productLikes: query.data ?? [],
    } as const;
};
