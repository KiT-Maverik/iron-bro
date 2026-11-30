import { useMutation } from '@tanstack/react-query';

import { updateProduct } from '@art/api';
import type { Id, UpdateProduct_RequestPayload, UpdateProduct_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type UpdateProduct_Variables = {
    productId: Id;
    request: UpdateProduct_RequestPayload;
};
type UpdateProduct_MutationOptions = UnifiedMutationOptions<UpdateProduct_ResponsePayload, UpdateProduct_Variables>;
type UpdateProduct_MutationResult = UnifiedMutationResult<UpdateProduct_ResponsePayload, UpdateProduct_Variables>;

export const useUpdateProduct = (options: UpdateProduct_MutationOptions = {}) => {
    const mutation: UpdateProduct_MutationResult = useMutation({
        mutationFn: async ({ productId, request }: UpdateProduct_Variables) => {
            const response = await updateProduct(productId, request);
            return response.data;
        },
        ...options,
    });

    return {
        updateProduct: mutation,
    } as const;
};
