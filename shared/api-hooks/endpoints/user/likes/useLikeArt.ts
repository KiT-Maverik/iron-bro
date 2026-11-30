import { useMutation, useQueryClient } from '@tanstack/react-query';

import { likeArt } from '@art/api';
import type { ArtLikeState, Id, LikeArt_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

import { updateArtLikeCaches } from './likeState.cache';

type LikeArt_MutationContext = {
    previousGetArt?: unknown;
    previousListArts?: unknown;
};

type LikeArt_MutationOptions = UnifiedMutationOptions<LikeArt_ResponsePayload, Id, LikeArt_MutationContext>;
type LikeArt_MutationResult = UnifiedMutationResult<LikeArt_ResponsePayload, Id, LikeArt_MutationContext>;

export const useLikeArt = (options: LikeArt_MutationOptions = {}) => {
    const queryClient = useQueryClient();
    const mutation: LikeArt_MutationResult = useMutation({
        ...options,
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: true,
        },
        mutationFn: async (artId: Id) => {
            const response = await likeArt(artId);
            return response.data;
        },
        onMutate: async (artId: Id, mutationContext) => {
            await Promise.all([
                queryClient.cancelQueries({ queryKey: ['getArt', artId] }),
                queryClient.cancelQueries({ queryKey: ['listArts'] }),
            ]);
            const previousGetArt = queryClient.getQueryData(['getArt', artId]);
            const previousListArts = queryClient.getQueryData(['listArts']);
            const currentLikesCount =
                queryClient.getQueryData<{ isLikedByCurrentUser: boolean; likesCount: number }>(['getArt', artId])
                    ?.likesCount ?? 0;

            updateArtLikeCaches(queryClient, artId, {
                isLikedByCurrentUser: true,
                likesCount: currentLikesCount + 1,
            });

            const context: LikeArt_MutationContext = {
                previousGetArt,
                previousListArts,
            };

            await options.onMutate?.(artId, mutationContext);
            return context;
        },
        onError: async (error, artId, context, mutationContext) => {
            if (context?.previousGetArt !== undefined) {
                queryClient.setQueryData(['getArt', artId], context.previousGetArt);
            }
            if (context?.previousListArts !== undefined) {
                queryClient.setQueryData(['listArts'], context.previousListArts);
            }

            await options.onError?.(error, artId, context, mutationContext);
        },
        onSuccess: async (data: LikeArt_ResponsePayload, artId, context, mutationContext) => {
            updateArtLikeCaches(queryClient, artId, data);
            await queryClient.invalidateQueries({ queryKey: ['getCurrentUserArtLikes'] });
            await options.onSuccess?.(data, artId, context, mutationContext);
        },
        onSettled: async (data, error, artId, context, mutationContext) => {
            await options.onSettled?.(data, error, artId, context, mutationContext);
        },
    });

    return {
        likeArt: mutation,
    } as const;
};
