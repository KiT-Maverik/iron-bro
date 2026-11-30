import { useMutation } from '@tanstack/react-query';

import { changePassword } from '@art/api';
import type { ChangePassword_RequestPayload, ChangePassword_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type ChangePassword_MutationOptions = UnifiedMutationOptions<
    ChangePassword_ResponsePayload,
    ChangePassword_RequestPayload
>;
type ChangePassword_MutationResult = UnifiedMutationResult<
    ChangePassword_ResponsePayload,
    ChangePassword_RequestPayload
>;

export const useChangePassword = (options: ChangePassword_MutationOptions = {}) => {
    const mutation: ChangePassword_MutationResult = useMutation({
        ...options,
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: true,
        },
        mutationFn: async (request: ChangePassword_RequestPayload) => {
            const response = await changePassword(request);
            return response.data;
        },
    });

    return {
        changePassword: mutation,
    } as const;
};
