import { useMutation } from '@tanstack/react-query';

import { createProposition } from '@art/api';
import type { CreateProposition_RequestPayload, CreateProposition_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type CreateProposition_MutationOptions = UnifiedMutationOptions<
    CreateProposition_ResponsePayload,
    CreateProposition_RequestPayload
>;
type CreateProposition_MutationResult = UnifiedMutationResult<
    CreateProposition_ResponsePayload,
    CreateProposition_RequestPayload
>;

export const useCreateProposition = (options: CreateProposition_MutationOptions = {}) => {
    const mutation: CreateProposition_MutationResult = useMutation({
        mutationFn: async (request: CreateProposition_RequestPayload) => {
            const response = await createProposition(request);
            return response.data;
        },
        ...options,
    });

    return {
        createProposition: mutation,
    } as const;
};
