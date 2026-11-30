import { useMutation } from '@tanstack/react-query';

import { createPropositionNote } from '@art/api';
import type { CreatePropositionNote_RequestPayload, CreatePropositionNote_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type CreatePropositionNote_MutationOptions = UnifiedMutationOptions<
    CreatePropositionNote_ResponsePayload,
    CreatePropositionNote_RequestPayload
>;
type CreatePropositionNote_MutationResult = UnifiedMutationResult<
    CreatePropositionNote_ResponsePayload,
    CreatePropositionNote_RequestPayload
>;

export const useCreatePropositionNote = (options: CreatePropositionNote_MutationOptions = {}) => {
    const mutation: CreatePropositionNote_MutationResult = useMutation({
        mutationFn: async (request: CreatePropositionNote_RequestPayload) => {
            const response = await createPropositionNote(request.propositionId, request);
            return response.data;
        },
        ...options,
    });

    return {
        createPropositionNote: mutation,
    } as const;
};
