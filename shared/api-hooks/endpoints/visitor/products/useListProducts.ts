import { useQuery } from '@tanstack/react-query';

import { listProducts } from '@art/api';
import type { ListProducts_ResponsePayload } from '@art/contracts';

import type { UnifiedQueryOptions, UnifiedQueryResult } from '@types';

type ListProducts_QueryKey = readonly ['listProducts'];
type ListProducts_QueryOptions = UnifiedQueryOptions<
    ListProducts_ResponsePayload,
    ListProducts_ResponsePayload,
    ListProducts_QueryKey
>;
type ListProducts_QueryResult = UnifiedQueryResult<ListProducts_ResponsePayload>;

export const useListProducts = (options: ListProducts_QueryOptions = {}) => {
    const query: ListProducts_QueryResult = useQuery({
        ...options,
        queryFn: async () => {
            const response = await listProducts();
            return response.data;
        },
        queryKey: ['listProducts'],
    });
    const products: ListProducts_ResponsePayload = query.data ?? [];

    return {
        products,
        getProducts: query,
    } as const;
};
