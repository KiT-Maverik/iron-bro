import type { z } from 'zod';

import { Product_Response_Schema } from '@art/db/safe';

export const Product_GenericResponsePayload = Product_Response_Schema;

export type Product_GenericResponsePayload = z.infer<typeof Product_GenericResponsePayload>;

export const product_genericResponse = Product_GenericResponsePayload;
