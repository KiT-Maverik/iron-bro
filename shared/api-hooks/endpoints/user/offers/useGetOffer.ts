import { useQuery } from '@tanstack/react-query';

import { getOffer } from '@art/api';
import type { GetOffer_ResponsePayload, Id } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetOffer_QueryKey = readonly ['getOffer', Id | undefined];
type GetOffer_QueryOptions = UnifiedQueryOptions<GetOffer_ResponsePayload, GetOffer_ResponsePayload, GetOffer_QueryKey>;
type GetOffer_QueryResult = UnifiedQueryResult<GetOffer_ResponsePayload>;

export const useGetOffer = (offerId?: Id, options: GetOffer_QueryOptions = {}) => {
    const query: GetOffer_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(offerId),
        queryFn: async () => {
            const response = await getOffer(offerId as Id);
            return response.data;
        },
        queryKey: ['getOffer', offerId],
    });

    return {
        offer: query.data,
        getOffer: query,
    } as const;
};
