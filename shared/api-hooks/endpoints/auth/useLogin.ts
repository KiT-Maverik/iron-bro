import { useMutation, useQueryClient } from '@tanstack/react-query';

import { login, setAccessToken } from '@art/api';
import type { Login_RequestPayload, Login_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

import { invalidatePersonalizedQueryCaches } from './personalizedQueryCache';

type Login_MutationOptions = UnifiedMutationOptions<Login_ResponsePayload, Login_RequestPayload>;
type Login_MutationResult = UnifiedMutationResult<Login_ResponsePayload, Login_RequestPayload>;

export const useLogin = (options: Login_MutationOptions = {}) => {
    const queryClient = useQueryClient();
    const mutation: Login_MutationResult = useMutation({
        ...options,
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: false,
        },
        mutationFn: async (request: Login_RequestPayload) => {
            const response = await login(request);
            const payload = response.data;
            setAccessToken(payload.accessToken);
            queryClient.setQueryData(['getCurrentUser'], payload.user);
            await invalidatePersonalizedQueryCaches(queryClient);
            return payload;
        },
    });

    return {
        login: mutation,
    } as const;
};
