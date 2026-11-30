import { useQuery } from '@tanstack/react-query';

import { getArtProduct } from '@art/api';
import type { GetArtProduct_ResponsePayload, Id } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetArtProduct_QueryKey = readonly ['getArtProduct', Id | undefined];
type GetArtProduct_QueryOptions = UnifiedQueryOptions<
    GetArtProduct_ResponsePayload,
    GetArtProduct_ResponsePayload,
    GetArtProduct_QueryKey
>;
type GetArtProduct_QueryResult = UnifiedQueryResult<GetArtProduct_ResponsePayload>;

export const useGetArtProduct = (productId?: Id, options: GetArtProduct_QueryOptions = {}) => {
    const query: GetArtProduct_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(productId),
        queryFn: async () => {
            const response = await getArtProduct(productId as Id);
            return response.data;
        },
        queryKey: ['getArtProduct', productId],
    });

    return {
        product: query.data,
        getProduct: query,
    } as const;
};
