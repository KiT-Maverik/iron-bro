import type { QueryClient } from '@tanstack/react-query';

/**
 * Clears all personalized query caches (queries that depend on the current user's identity)
 * This should be called when user logs out
 */
export const clearPersonalizedQueryCaches = (queryClient: QueryClient): void => {
    // Clear caches for queries that depend on current user
    const personalizationPrefixes = ['getCurrentUser', 'getCurrentUserArtLikes', 'getCurrentUserProductLikes'];

    queryClient
        .getQueryCache()
        .getAll()
        .forEach((query) => {
            const queryKey = query.queryKey;
            if (Array.isArray(queryKey) && queryKey.length > 0) {
                const firstKey = queryKey[0];
                if (
                    typeof firstKey === 'string' &&
                    personalizationPrefixes.some((prefix) => firstKey.startsWith(prefix))
                ) {
                    queryClient.removeQueries({ queryKey });
                }
            }
        });
};

/**
 * Invalidates all personalized query caches
 * This should be called when user logs in or session is refreshed
 */
export const invalidatePersonalizedQueryCaches = async (queryClient: QueryClient): Promise<void> => {
    const personalizationPrefixes = ['getCurrentUser', 'getCurrentUserArtLikes', 'getCurrentUserProductLikes'];

    await Promise.all(
        personalizationPrefixes.map((prefix) =>
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const queryKey = query.queryKey;
                    return Array.isArray(queryKey) && queryKey.length > 0 && queryKey[0] === prefix;
                },
            }),
        ),
    );
};
