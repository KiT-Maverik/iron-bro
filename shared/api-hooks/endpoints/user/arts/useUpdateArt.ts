import { useMutation } from '@tanstack/react-query';

import { updateArt } from '@art/api';
import type { Id, UpdateArt_RequestPayload, UpdateArt_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type UpdateArt_Variables = {
    artId: Id;
    request: UpdateArt_RequestPayload;
};

type UpdateArt_MutationOptions = UnifiedMutationOptions<UpdateArt_ResponsePayload, UpdateArt_Variables>;

type UpdateArt_MutationResult = UnifiedMutationResult<UpdateArt_ResponsePayload, UpdateArt_Variables>;

export const useUpdateArt = (options: UpdateArt_MutationOptions = {}) => {
    const mutation: UpdateArt_MutationResult = useMutation({
        mutationFn: async ({ artId, request }: UpdateArt_Variables) => {
            const response = await updateArt(artId, request);
            return response.data;
        },
        ...options,
    });

    return {
        updateArt: mutation,
    } as const;
};
