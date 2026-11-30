import { useMutation } from '@tanstack/react-query';

import { restorePassword } from '@art/api';
import type { RestorePassword_RequestPayload, RestorePassword_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type RestorePassword_MutationOptions = UnifiedMutationOptions<
    RestorePassword_ResponsePayload,
    RestorePassword_RequestPayload
>;
type RestorePassword_MutationResult = UnifiedMutationResult<
    RestorePassword_ResponsePayload,
    RestorePassword_RequestPayload
>;

export const useRestorePassword = (options: RestorePassword_MutationOptions = {}) => {
    const mutation: RestorePassword_MutationResult = useMutation({
        ...options,
        meta: {
            ...(options.meta ?? {}),
            requiresAuth: false,
        },
        mutationFn: async (request: RestorePassword_RequestPayload) => {
            const response = await restorePassword(request);
            return response.data;
        },
    });

    return {
        restorePassword: mutation,
    } as const;
};
