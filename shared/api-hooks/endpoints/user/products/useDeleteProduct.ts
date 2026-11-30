import { useMutation } from '@tanstack/react-query';

import { deleteProduct } from '@art/api';
import type { Id } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type DeleteProduct_Variables = Id;
type DeleteProduct_MutationOptions = UnifiedMutationOptions<void, DeleteProduct_Variables>;
type DeleteProduct_MutationResult = UnifiedMutationResult<void, DeleteProduct_Variables>;

export const useDeleteProduct = (options: DeleteProduct_MutationOptions = {}) => {
    const mutation: DeleteProduct_MutationResult = useMutation({
        mutationFn: async (productId: Id) => {
            await deleteProduct(productId);
        },
        ...options,
    });

    return {
        deleteProduct: mutation,
    } as const;
};
