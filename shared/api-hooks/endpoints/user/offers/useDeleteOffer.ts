import { useMutation } from '@tanstack/react-query';

import { deleteOffer } from '@art/api';
import type { Id } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type DeleteOffer_Variables = Id;
type DeleteOffer_MutationOptions = UnifiedMutationOptions<void, DeleteOffer_Variables>;
type DeleteOffer_MutationResult = UnifiedMutationResult<void, DeleteOffer_Variables>;

export const useDeleteOffer = (options: DeleteOffer_MutationOptions = {}) => {
    const mutation: DeleteOffer_MutationResult = useMutation({
        mutationFn: async (offerId: Id) => {
            await deleteOffer(offerId);
        },
        ...options,
    });

    return {
        deleteOffer: mutation,
    } as const;
};
