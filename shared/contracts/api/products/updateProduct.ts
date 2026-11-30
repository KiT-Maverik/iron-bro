import type { z } from 'zod';

import { Product_Request_Schema } from '@art/db/safe';

import { Product_GenericResponsePayload } from '@generics';

export const updateProduct_RequestPayload = Product_Request_Schema.omit({ id: true });

export type UpdateProduct_RequestPayload = z.infer<typeof updateProduct_RequestPayload>;

export const updateProduct_ResponsePayload = Product_GenericResponsePayload;

export type UpdateProduct_ResponsePayload = z.infer<typeof updateProduct_ResponsePayload>;
