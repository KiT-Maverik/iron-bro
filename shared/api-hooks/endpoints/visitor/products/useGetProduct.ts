import { useQuery } from '@tanstack/react-query';

import { getProduct } from '@art/api';
import type { GetProduct_ResponsePayload, Id } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type GetProduct_QueryKey = readonly ['getProduct', Id | undefined];
type GetProduct_QueryOptions = UnifiedQueryOptions<
    GetProduct_ResponsePayload,
    GetProduct_ResponsePayload,
    GetProduct_QueryKey
>;
type GetProduct_QueryResult = UnifiedQueryResult<GetProduct_ResponsePayload>;

export const useGetProduct = (productId?: Id, options: GetProduct_QueryOptions = {}) => {
    const query: GetProduct_QueryResult = useQuery({
        ...options,
        enabled: (options.enabled ?? true) && Boolean(productId),
        queryFn: async () => {
            const response = await getProduct(productId as Id);
            return response.data;
        },
        queryKey: ['getProduct', productId],
    });

    return {
        product: query.data,
        getProduct: query,
    } as const;
};
