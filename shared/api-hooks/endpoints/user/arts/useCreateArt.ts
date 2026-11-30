import { useMutation } from '@tanstack/react-query';

import { createArt } from '@art/api';
import { CreateArt_RequestPayload, CreateArt_ResponsePayload } from '@art/contracts';

import { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type CreateArt_MutationOptions = UnifiedMutationOptions<CreateArt_ResponsePayload, CreateArt_RequestPayload>;

type CreateArt_MutationResult = UnifiedMutationResult<CreateArt_ResponsePayload, CreateArt_RequestPayload>;

export const useCreateArt = (options: CreateArt_MutationOptions = {}) => {
    const mutation: CreateArt_MutationResult = useMutation({
        mutationFn: async (request: CreateArt_RequestPayload) => {
            const response = await createArt(request);
            return response.data;
        },
        ...options,
    });

    return {
        createArt: mutation,
    } as const;
};
