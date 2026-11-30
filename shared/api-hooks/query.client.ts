import { MutationCache, QueryClient } from '@tanstack/react-query';

import { hasAccessToken } from '@art/api';

export const AUTH_GUARD_BLOCKED_ERROR_NAME = 'AuthGuardBlockedError';

const createAuthGuardBlockedError = (): Error => {
    const error = new Error('Authentication required. Mutation was blocked before API request.');
    error.name = AUTH_GUARD_BLOCKED_ERROR_NAME;
    return error;
};

export const isAuthenticated = (): boolean => hasAccessToken();

export const apiQueryClient = new QueryClient({
    mutationCache: new MutationCache({
        onMutate: (_variables, mutation) => {
            const requiresAuth = mutation.meta?.requiresAuth === true;

            if (requiresAuth && !isAuthenticated()) {
                throw createAuthGuardBlockedError();
            }
        },
    }),
    defaultOptions: {
        queries: {
            enabled: (query) => {
                const requiresAuth = query.meta?.requiresAuth === true;
                return requiresAuth ? isAuthenticated() : true;
            },
            gcTime: 5 * 60 * 1000,
            retry: 1,
            staleTime: 60 * 1000,
        },
    },
});
