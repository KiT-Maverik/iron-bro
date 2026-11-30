import { useMutation } from '@tanstack/react-query';

import { deletePropositionNote } from '@art/api';
import type { Id } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type DeletePropositionNote_Variables = Id;
type DeletePropositionNote_MutationOptions = UnifiedMutationOptions<void, DeletePropositionNote_Variables>;
type DeletePropositionNote_MutationResult = UnifiedMutationResult<void, DeletePropositionNote_Variables>;

export const useDeletePropositionNote = (options: DeletePropositionNote_MutationOptions = {}) => {
    const mutation: DeletePropositionNote_MutationResult = useMutation({
        mutationFn: async (propositionNoteId: Id) => {
            await deletePropositionNote(propositionNoteId);
        },
        ...options,
    });

    return {
        deletePropositionNote: mutation,
    } as const;
};
