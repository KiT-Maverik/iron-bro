import { useMutation, useQueryClient } from '@tanstack/react-query';

import { clearAccessToken, logout } from '@art/api';
import type { Logout_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

import { clearPersonalizedQueryCaches } from './personalizedQueryCache';

type Logout_MutationOptions = UnifiedMutationOptions<Logout_ResponsePayload, void>;
type Logout_MutationResult = UnifiedMutationResult<Logout_ResponsePayload, void>;

export const useLogout = (options: Logout_MutationOptions = {}) => {
    const queryClient = useQueryClient();
    const mutation: Logout_MutationResult = useMutation({
        ...options,
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: true,
        },
        mutationFn: async () => {
            const response = await logout();
            return response.data;
        },
        onSettled: async (data, error, variables, onMutateResult, context) => {
            clearAccessToken();
            queryClient.removeQueries({ queryKey: ['getCurrentUser'] });
            clearPersonalizedQueryCaches(queryClient);
            await options.onSettled?.(data, error, variables, onMutateResult, context);
        },
    });

    return {
        logout: mutation,
    } as const;
};
