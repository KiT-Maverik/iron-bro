import { useMutation } from '@tanstack/react-query';

import { updatePropositionNote } from '@art/api';
import type { Id, UpdatePropositionNote_RequestPayload, UpdatePropositionNote_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type UpdatePropositionNote_Variables = {
    propositionNoteId: Id;
    request: UpdatePropositionNote_RequestPayload;
};
type UpdatePropositionNote_MutationOptions = UnifiedMutationOptions<
    UpdatePropositionNote_ResponsePayload,
    UpdatePropositionNote_Variables
>;
type UpdatePropositionNote_MutationResult = UnifiedMutationResult<
    UpdatePropositionNote_ResponsePayload,
    UpdatePropositionNote_Variables
>;

export const useUpdatePropositionNote = (options: UpdatePropositionNote_MutationOptions = {}) => {
    const mutation: UpdatePropositionNote_MutationResult = useMutation({
        mutationFn: async ({ propositionNoteId, request }: UpdatePropositionNote_Variables) => {
            const response = await updatePropositionNote(propositionNoteId, request);
            return response.data;
        },
        ...options,
    });

    return {
        updatePropositionNote: mutation,
    } as const;
};
