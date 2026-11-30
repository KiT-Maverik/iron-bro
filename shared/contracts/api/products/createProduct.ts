import type { z } from 'zod';

import { Product_Request_Schema } from '@art/db/safe';

import { Product_GenericResponsePayload } from '@generics';

export const createProduct_RequestPayload = Product_Request_Schema.omit({ id: true });

export type CreateProduct_RequestPayload = z.infer<typeof createProduct_RequestPayload>;

export const createProduct_ResponsePayload = Product_GenericResponsePayload;

export type CreateProduct_ResponsePayload = z.infer<typeof createProduct_ResponsePayload>;
