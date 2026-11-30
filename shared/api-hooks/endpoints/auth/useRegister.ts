import { useMutation, useQueryClient } from '@tanstack/react-query';

import { register, setAccessToken } from '@art/api';
import type { Register_RequestPayload, Register_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

import { invalidatePersonalizedQueryCaches } from './personalizedQueryCache';

type Register_MutationOptions = UnifiedMutationOptions<Register_ResponsePayload, Register_RequestPayload>;
type Register_MutationResult = UnifiedMutationResult<Register_ResponsePayload, Register_RequestPayload>;

export const useRegister = (options: Register_MutationOptions = {}) => {
    const queryClient = useQueryClient();
    const mutation: Register_MutationResult = useMutation({
        ...options,
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: false,
        },
        mutationFn: async (request: Register_RequestPayload) => {
            const response = await register(request);
            const payload = response.data;
            setAccessToken(payload.accessToken);
            queryClient.setQueryData(['getCurrentUser'], payload.user);
            await invalidatePersonalizedQueryCaches(queryClient);
            return payload;
        },
    });

    return {
        register: mutation,
    } as const;
};
