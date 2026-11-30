import { useMutation } from '@tanstack/react-query';

import { deleteArt } from '@art/api';
import type { Id } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type DeleteArt_Variables = Id;

type DeleteArt_MutationOptions = UnifiedMutationOptions<void, DeleteArt_Variables>;

type DeleteArt_MutationResult = UnifiedMutationResult<void, DeleteArt_Variables>;

export const useDeleteArt = (options: DeleteArt_MutationOptions = {}) => {
    const mutation: DeleteArt_MutationResult = useMutation({
        mutationFn: async (artId: Id) => {
            await deleteArt(artId);
        },
        ...options,
    });

    return {
        deleteArt: mutation,
    } as const;
};
