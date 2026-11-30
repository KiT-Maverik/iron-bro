import { useMutation } from '@tanstack/react-query';

import { createProduct } from '@art/api';
import type { CreateProduct_RequestPayload, CreateProduct_ResponsePayload } from '@art/contracts';

import type { UnifiedMutationOptions, UnifiedMutationResult } from '@types';

type CreateProduct_MutationOptions = UnifiedMutationOptions<
    CreateProduct_ResponsePayload,
    CreateProduct_RequestPayload
>;
type CreateProduct_MutationResult = UnifiedMutationResult<CreateProduct_ResponsePayload, CreateProduct_RequestPayload>;

export const useCreateProduct = (options: CreateProduct_MutationOptions = {}) => {
    const mutation: CreateProduct_MutationResult = useMutation({
        mutationFn: async (request: CreateProduct_RequestPayload) => {
            const response = await createProduct(request);
            return response.data;
        },
        ...options,
    });

    return {
        createProduct: mutation,
    } as const;
};
