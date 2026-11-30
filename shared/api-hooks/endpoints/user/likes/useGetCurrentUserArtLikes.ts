import { useQuery } from '@tanstack/react-query';

import { getCurrentUserArtLikes } from '@art/api';
import type { GetCurrentUserArtLikes_ResponsePayload } from '@art/contracts';

import { useAuthAccessToken } from '@hooks';
import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetCurrentUserArtLikes_QueryKey = readonly ['getCurrentUserArtLikes'];
type GetCurrentUserArtLikes_QueryOptions = UnifiedQueryOptions<
    GetCurrentUserArtLikes_ResponsePayload,
    GetCurrentUserArtLikes_ResponsePayload,
    GetCurrentUserArtLikes_QueryKey
>;
type GetCurrentUserArtLikes_QueryResult = UnifiedQueryResult<GetCurrentUserArtLikes_ResponsePayload>;

export const useGetCurrentUserArtLikes = (options: GetCurrentUserArtLikes_QueryOptions = {}) => {
    const accessToken = useAuthAccessToken();
    const query: GetCurrentUserArtLikes_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(accessToken),
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: true,
        },
        queryFn: async () => {
            const response = await getCurrentUserArtLikes();
            return response.data;
        },
        queryKey: ['getCurrentUserArtLikes'],
    });

    return {
        artLikes: query.data ?? [],
        getCurrentUserArtLikes: query,
    } as const;
};
