import { useMutation } from '@tanstack/react-query';

import { createOffer } from '@art/api';
import type { CreateOffer_RequestPayload, CreateOffer_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type CreateOffer_MutationOptions = UnifiedMutationOptions<CreateOffer_ResponsePayload, CreateOffer_RequestPayload>;
type CreateOffer_MutationResult = UnifiedMutationResult<CreateOffer_ResponsePayload, CreateOffer_RequestPayload>;

export const useCreateOffer = (options: CreateOffer_MutationOptions = {}) => {
    const mutation: CreateOffer_MutationResult = useMutation({
        mutationFn: async (request: CreateOffer_RequestPayload) => {
            const response = await createOffer(request);
            return response.data;
        },
        ...options,
    });

    return {
        createOffer: mutation,
    } as const;
};
