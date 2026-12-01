/**
 * ARCHIVED ART EXAMPLE — NOT ACTIVE, EXPORTED, TYPECHECKED OR EXECUTABLE.
 * Source: shared/api-hooks/endpoints/auth/personalizedQueryCache.ts
 * Distinct reusable idea: Invalidating and removing identity-dependent cached queries on session changes.
 *
 * Art endpoint clients, auth state, and request contracts no longer exist.
 * Do not copy the old imports or auth assumptions. Adapt only the pattern
 * to Iron Bro schemas, access policies, and stable TanStack Query keys.
 * Lines below are commented verbatim for reference.
 */
// import type { QueryClient } from '@tanstack/react-query';
// 
// export const invalidatePersonalizedQueryCaches = async (queryClient: QueryClient): Promise<void> => {
//     await Promise.all([
//         queryClient.invalidateQueries({ queryKey: ['getCurrentUserArtLikes'] }),
//         queryClient.invalidateQueries({ queryKey: ['getCurrentUserProductLikes'] }),
//         queryClient.invalidateQueries({ queryKey: ['listArts'] }),
//         queryClient.invalidateQueries({ queryKey: ['listProducts'] }),
//         queryClient.invalidateQueries({ queryKey: ['listArtProducts'] }),
//         queryClient.invalidateQueries({ queryKey: ['getArt'] }),
//         queryClient.invalidateQueries({ queryKey: ['getArtProduct'] }),
//         queryClient.invalidateQueries({ queryKey: ['getProduct'] }),
//     ]);
// };
// 
// export const clearPersonalizedQueryCaches = (queryClient: QueryClient): void => {
//     queryClient.removeQueries({ queryKey: ['getCurrentUserArtLikes'] });
//     queryClient.removeQueries({ queryKey: ['getCurrentUserProductLikes'] });
//     queryClient.removeQueries({ queryKey: ['listArts'] });
//     queryClient.removeQueries({ queryKey: ['listProducts'] });
//     queryClient.removeQueries({ queryKey: ['listArtProducts'] });
//     queryClient.removeQueries({ queryKey: ['getArt'] });
//     queryClient.removeQueries({ queryKey: ['getArtProduct'] });
//     queryClient.removeQueries({ queryKey: ['getProduct'] });
// };
// 
