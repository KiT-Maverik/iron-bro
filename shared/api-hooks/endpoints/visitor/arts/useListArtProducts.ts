import { useQuery } from '@tanstack/react-query';

import { listArtProducts } from '@art/api';
import type { Id, ListArtProducts_ResponsePayload } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type ListArtProducts_QueryKey = readonly ['listArtProducts', Id | undefined];
type ListArtProducts_QueryOptions = UnifiedQueryOptions<
    ListArtProducts_ResponsePayload,
    ListArtProducts_ResponsePayload,
    ListArtProducts_QueryKey
>;
type ListArtProducts_QueryResult = UnifiedQueryResult<ListArtProducts_ResponsePayload>;

export const useListArtProducts = (artId?: Id, options: ListArtProducts_QueryOptions = {}) => {
    const query: ListArtProducts_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(artId),
        queryFn: async () => {
            const response = await listArtProducts(artId as Id);
            return response.data;
        },
        queryKey: ['listArtProducts', artId],
    });
    const products: ListArtProducts_ResponsePayload = query.data ?? [];

    return {
        products,
        getProducts: query,
    } as const;
};
