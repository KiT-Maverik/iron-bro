/**
 * ARCHIVED ART EXAMPLE — NOT ACTIVE, EXPORTED, TYPECHECKED OR EXECUTABLE.
 * Source: shared/api-hooks/endpoints/user/likes/useLikeProduct.ts
 * Distinct reusable idea: Optimistic mutation with query cancellation, cached snapshots, rollback on failure and invalidation.
 *
 * Art endpoint clients, auth state, and request contracts no longer exist.
 * Do not copy the old imports or auth assumptions. Adapt only the pattern
 * to Iron Bro schemas, access policies, and stable TanStack Query keys.
 * Lines below are commented verbatim for reference.
 */
// import { useMutation, useQueryClient } from '@tanstack/react-query';
// 
// import { likeProduct } from '@iron-bro/api';
// import type { Id, LikeProduct_ResponsePayload, ProductLikeState } from '@iron-bro/contracts';
// 
// import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';
// 
// import { updateProductLikeCaches } from './likeState.cache';
// 
// type LikeProduct_MutationContext = {
//     previousGetArtProduct?: unknown;
//     previousGetProduct?: unknown;
//     previousListArtProducts?: Array<readonly [readonly unknown[], unknown]>;
//     previousListProducts?: unknown;
// };
// 
// type LikeProduct_MutationOptions = UnifiedMutationOptions<LikeProduct_ResponsePayload, Id, LikeProduct_MutationContext>;
// type LikeProduct_MutationResult = UnifiedMutationResult<LikeProduct_ResponsePayload, Id, LikeProduct_MutationContext>;
// 
// export const useLikeProduct = (options: LikeProduct_MutationOptions = {}) => {
//     const queryClient = useQueryClient();
//     const mutation: LikeProduct_MutationResult = useMutation({
//         ...options,
//         meta: {
//             ...(options.meta ?? {}),
//             requiresAuth: true,
//         },
//         mutationFn: async (productId: Id) => {
//             const response = await likeProduct(productId);
//             return response.data;
//         },
//         onMutate: async (productId: Id, mutationContext) => {
//             await Promise.all([
//                 queryClient.cancelQueries({ queryKey: ['getProduct', productId] }),
//                 queryClient.cancelQueries({ queryKey: ['getArtProduct', productId] }),
//                 queryClient.cancelQueries({ queryKey: ['listProducts'] }),
//                 queryClient.cancelQueries({ queryKey: ['listArtProducts'] }),
//             ]);
//             const previousGetProduct = queryClient.getQueryData(['getProduct', productId]);
//             const previousGetArtProduct = queryClient.getQueryData(['getArtProduct', productId]);
//             const previousListProducts = queryClient.getQueryData(['listProducts']);
//             const previousListArtProducts = queryClient.getQueriesData({ queryKey: ['listArtProducts'] });
//             const currentLikesCount =
//                 queryClient.getQueryData<{ isLikedByCurrentUser: boolean; likesCount: number }>([
//                     'getProduct',
//                     productId,
//                 ])?.likesCount ??
//                 queryClient.getQueryData<{ isLikedByCurrentUser: boolean; likesCount: number }>([
//                     'getArtProduct',
//                     productId,
//                 ])?.likesCount ??
//                 0;
// 
//             updateProductLikeCaches(queryClient, productId, {
//                 isLikedByCurrentUser: true,
//                 likesCount: currentLikesCount + 1,
//             });
// 
//             const context: LikeProduct_MutationContext = {
//                 previousGetArtProduct,
//                 previousGetProduct,
//                 previousListArtProducts,
//                 previousListProducts,
//             };
// 
//             await options.onMutate?.(productId, mutationContext);
//             return context;
//         },
//         onError: async (error, productId, context, mutationContext) => {
//             if (context?.previousGetProduct !== undefined) {
//                 queryClient.setQueryData(['getProduct', productId], context.previousGetProduct);
//             }
//             if (context?.previousGetArtProduct !== undefined) {
//                 queryClient.setQueryData(['getArtProduct', productId], context.previousGetArtProduct);
//             }
//             if (context?.previousListProducts !== undefined) {
//                 queryClient.setQueryData(['listProducts'], context.previousListProducts);
//             }
//             for (const [queryKey, data] of context?.previousListArtProducts ?? []) {
//                 queryClient.setQueryData(queryKey, data);
//             }
// 
//             await options.onError?.(error, productId, context, mutationContext);
//         },
//         onSuccess: async (data: LikeProduct_ResponsePayload, productId, context, mutationContext) => {
//             updateProductLikeCaches(queryClient, productId, data);
//             await queryClient.invalidateQueries({ queryKey: ['getCurrentUserProductLikes'] });
//             await options.onSuccess?.(data, productId, context, mutationContext);
//         },
//         onSettled: async (data, error, productId, context, mutationContext) => {
//             await options.onSettled?.(data, error, productId, context, mutationContext);
//         },
//     });
// 
//     return {
//         likeProduct: mutation,
//     } as const;
// };
// 
