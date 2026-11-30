import { useMutation } from '@tanstack/react-query';

import { deleteProposition } from '@art/api';
import type { Id } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type DeleteProposition_Variables = Id;
type DeleteProposition_MutationOptions = UnifiedMutationOptions<void, DeleteProposition_Variables>;
type DeleteProposition_MutationResult = UnifiedMutationResult<void, DeleteProposition_Variables>;

export const useDeleteProposition = (options: DeleteProposition_MutationOptions = {}) => {
    const mutation: DeleteProposition_MutationResult = useMutation({
        mutationFn: async (propositionId: Id) => {
            await deleteProposition(propositionId);
        },
        ...options,
    });

    return {
        deleteProposition: mutation,
    } as const;
};
