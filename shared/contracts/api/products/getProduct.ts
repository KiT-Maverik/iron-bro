import type { z } from 'zod';

import { productLikesMetadata_SubquerySchema } from '@art/db/safe';

import { Product_GenericResponsePayload } from '@generics';

export const getProduct_ResponsePayload = Product_GenericResponsePayload.and(productLikesMetadata_SubquerySchema);

export type GetProduct_ResponsePayload = z.infer<typeof getProduct_ResponsePayload>;
