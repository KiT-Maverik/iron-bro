import { useMutation, useQueryClient } from '@tanstack/react-query';

import { unlikeArt } from '@art/api';
import type { ArtLikeState, Id, UnlikeArt_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

import { updateArtLikeCaches } from './likeState.cache';

type UnlikeArt_MutationContext = {
    previousGetArt?: unknown;
    previousListArts?: unknown;
};

type UnlikeArt_MutationOptions = UnifiedMutationOptions<UnlikeArt_ResponsePayload, Id, UnlikeArt_MutationContext>;
type UnlikeArt_MutationResult = UnifiedMutationResult<UnlikeArt_ResponsePayload, Id, UnlikeArt_MutationContext>;

export const useUnlikeArt = (options: UnlikeArt_MutationOptions = {}) => {
    const queryClient = useQueryClient();
    const mutation: UnlikeArt_MutationResult = useMutation({
        ...options,
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: true,
        },
        mutationFn: async (artId: Id) => {
            const response = await unlikeArt(artId);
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
                isLikedByCurrentUser: false,
                likesCount: Math.max(0, currentLikesCount - 1),
            });

            const context: UnlikeArt_MutationContext = {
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
        onSuccess: async (data: UnlikeArt_ResponsePayload, artId, context, mutationContext) => {
            updateArtLikeCaches(queryClient, artId, data);
            await queryClient.invalidateQueries({ queryKey: ['getCurrentUserArtLikes'] });
            await options.onSuccess?.(data, artId, context, mutationContext);
        },
        onSettled: async (data, error, artId, context, mutationContext) => {
            await options.onSettled?.(data, error, artId, context, mutationContext);
        },
    });

    return {
        unlikeArt: mutation,
    } as const;
};
