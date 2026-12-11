import { QueryClient } from '@tanstack/react-query';

/**
 * Create one TanStack QueryClient per React application tree / SSR request.
 * Sharing a module singleton on the server risks leaking cached data between users.
 * HTTP authorization belongs to the backend, not a client-side token guard.
 */
export const createApiQueryClient = (): QueryClient =>
    new QueryClient({
        defaultOptions: {
            queries: {
                gcTime: 5 * 60 * 1000,
                retry: 1,
                refetchOnWindowFocus: false,
                staleTime: 60 * 1000,
            },
        },
    });
