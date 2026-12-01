/**
 * ARCHIVED ART EXAMPLE — NOT ACTIVE, EXPORTED, TYPECHECKED OR EXECUTABLE.
 * Source: shared/api-hooks/endpoints/user/offers/useDeleteOffer.ts
 * Distinct reusable idea: DELETE mutation with a void response and identifier argument.
 *
 * Art endpoint clients, auth state, and request contracts no longer exist.
 * Do not copy the old imports or auth assumptions. Adapt only the pattern
 * to Iron Bro schemas, access policies, and stable TanStack Query keys.
 * Lines below are commented verbatim for reference.
 */
// import { useMutation } from '@tanstack/react-query';
// 
// import { deleteOffer } from '@iron-bro/api';
// import type { Id } from '@iron-bro/contracts';
// 
// import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';
// 
// type DeleteOffer_Variables = Id;
// type DeleteOffer_MutationOptions = UnifiedMutationOptions<void, DeleteOffer_Variables>;
// type DeleteOffer_MutationResult = UnifiedMutationResult<void, DeleteOffer_Variables>;
// 
// export const useDeleteOffer = (options: DeleteOffer_MutationOptions = {}) => {
//     const mutation: DeleteOffer_MutationResult = useMutation({
//         mutationFn: async (offerId: Id) => {
//             await deleteOffer(offerId);
//         },
//         ...options,
//     });
// 
//     return {
//         deleteOffer: mutation,
//     } as const;
// };
// 
