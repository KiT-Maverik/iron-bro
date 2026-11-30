import { useMutation } from '@tanstack/react-query';

import { updateProposition } from '@art/api';
import type { Id, UpdateProposition_RequestPayload, UpdateProposition_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type UpdateProposition_Variables = {
    propositionId: Id;
    request: UpdateProposition_RequestPayload;
};
type UpdateProposition_MutationOptions = UnifiedMutationOptions<
    UpdateProposition_ResponsePayload,
    UpdateProposition_Variables
>;
type UpdateProposition_MutationResult = UnifiedMutationResult<
    UpdateProposition_ResponsePayload,
    UpdateProposition_Variables
>;

export const useUpdateProposition = (options: UpdateProposition_MutationOptions = {}) => {
    const mutation: UpdateProposition_MutationResult = useMutation({
        mutationFn: async ({ propositionId, request }: UpdateProposition_Variables) => {
            const response = await updateProposition(propositionId, request);
            return response.data;
        },
        ...options,
    });

    return {
        updateProposition: mutation,
    } as const;
};
