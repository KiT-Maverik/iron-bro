import { useMutation, useQueryClient } from '@tanstack/react-query';

import { unlikeProduct } from '@art/api';
import type { Id, ProductLikeState, UnlikeProduct_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

import { updateProductLikeCaches } from './likeState.cache';

type UnlikeProduct_MutationContext = {
    previousGetArtProduct?: unknown;
    previousGetProduct?: unknown;
    previousListArtProducts?: Array<readonly [readonly unknown[], unknown]>;
    previousListProducts?: unknown;
};

type UnlikeProduct_MutationOptions = UnifiedMutationOptions<
    UnlikeProduct_ResponsePayload,
    Id,
    UnlikeProduct_MutationContext
>;
type UnlikeProduct_MutationResult = UnifiedMutationResult<
    UnlikeProduct_ResponsePayload,
    Id,
    UnlikeProduct_MutationContext
>;

export const useUnlikeProduct = (options: UnlikeProduct_MutationOptions = {}) => {
    const queryClient = useQueryClient();
    const mutation: UnlikeProduct_MutationResult = useMutation({
        ...options,
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: true,
        },
        mutationFn: async (productId: Id) => {
            const response = await unlikeProduct(productId);
            return response.data;
        },
        onMutate: async (productId: Id, mutationContext) => {
            await Promise.all([
                queryClient.cancelQueries({ queryKey: ['getProduct', productId] }),
                queryClient.cancelQueries({ queryKey: ['getArtProduct', productId] }),
                queryClient.cancelQueries({ queryKey: ['listProducts'] }),
                queryClient.cancelQueries({ queryKey: ['listArtProducts'] }),
            ]);
            const previousGetProduct = queryClient.getQueryData(['getProduct', productId]);
            const previousGetArtProduct = queryClient.getQueryData(['getArtProduct', productId]);
            const previousListProducts = queryClient.getQueryData(['listProducts']);
            const previousListArtProducts = queryClient.getQueriesData({ queryKey: ['listArtProducts'] });
            const currentLikesCount =
                queryClient.getQueryData<{ isLikedByCurrentUser: boolean; likesCount: number }>([
                    'getProduct',
                    productId,
                ])?.likesCount ??
                queryClient.getQueryData<{ isLikedByCurrentUser: boolean; likesCount: number }>([
                    'getArtProduct',
                    productId,
                ])?.likesCount ??
                0;

            updateProductLikeCaches(queryClient, productId, {
                isLikedByCurrentUser: false,
                likesCount: Math.max(0, currentLikesCount - 1),
            });

            const context: UnlikeProduct_MutationContext = {
                previousGetArtProduct,
                previousGetProduct,
                previousListArtProducts,
                previousListProducts,
            };

            await options.onMutate?.(productId, mutationContext);
            return context;
        },
        onError: async (error, productId, context, mutationContext) => {
            if (context?.previousGetProduct !== undefined) {
                queryClient.setQueryData(['getProduct', productId], context.previousGetProduct);
            }
            if (context?.previousGetArtProduct !== undefined) {
                queryClient.setQueryData(['getArtProduct', productId], context.previousGetArtProduct);
            }
            if (context?.previousListProducts !== undefined) {
                queryClient.setQueryData(['listProducts'], context.previousListProducts);
            }
            for (const [queryKey, data] of context?.previousListArtProducts ?? []) {
                queryClient.setQueryData(queryKey, data);
            }

            await options.onError?.(error, productId, context, mutationContext);
        },
        onSuccess: async (data: UnlikeProduct_ResponsePayload, productId, context, mutationContext) => {
            updateProductLikeCaches(queryClient, productId, data);
            await queryClient.invalidateQueries({ queryKey: ['getCurrentUserProductLikes'] });
            await options.onSuccess?.(data, productId, context, mutationContext);
        },
        onSettled: async (data, error, productId, context, mutationContext) => {
            await options.onSettled?.(data, error, productId, context, mutationContext);
        },
    });

    return {
        unlikeProduct: mutation,
    } as const;
};
