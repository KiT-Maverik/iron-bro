import { useMutation } from '@tanstack/react-query';

import { updateOffer } from '@art/api';
import type { Id, UpdateOffer_RequestPayload, UpdateOffer_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type UpdateOffer_Variables = {
    offerId: Id;
    request: UpdateOffer_RequestPayload;
};
type UpdateOffer_MutationOptions = UnifiedMutationOptions<UpdateOffer_ResponsePayload, UpdateOffer_Variables>;
type UpdateOffer_MutationResult = UnifiedMutationResult<UpdateOffer_ResponsePayload, UpdateOffer_Variables>;

export const useUpdateOffer = (options: UpdateOffer_MutationOptions = {}) => {
    const mutation: UpdateOffer_MutationResult = useMutation({
        mutationFn: async ({ offerId, request }: UpdateOffer_Variables) => {
            const response = await updateOffer(offerId, request);
            return response.data;
        },
        ...options,
    });

    return {
        updateOffer: mutation,
    } as const;
};
