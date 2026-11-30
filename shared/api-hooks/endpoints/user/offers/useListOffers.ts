import { useQuery } from '@tanstack/react-query';

import { listOffers } from '@art/api';
import type { ListOffers_ResponsePayload } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type ListOffers_QueryKey = readonly ['listOffers'];
type ListOffers_QueryOptions = UnifiedQueryOptions<
    ListOffers_ResponsePayload,
    ListOffers_ResponsePayload,
    ListOffers_QueryKey
>;
type ListOffers_QueryResult = UnifiedQueryResult<ListOffers_ResponsePayload>;

export const useListOffers = (options: ListOffers_QueryOptions = {}) => {
    const query: ListOffers_QueryResult = useQuery({
        ...options,
        queryFn: async () => {
            const response = await listOffers();
            return response.data;
        },
        queryKey: ['listOffers'],
    });

    return {
        offers: query.data ?? [],
        getOffers: query,
    } as const;
};
