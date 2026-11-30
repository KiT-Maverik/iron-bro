import { z } from 'zod';

import { productLikesMetadata_SubquerySchema, productSummary_ProjectionSchema } from '@art/db/safe';

export const listProducts_ProductResponse = productSummary_ProjectionSchema.and(productLikesMetadata_SubquerySchema);

export const listProducts_ResponsePayload = z.array(listProducts_ProductResponse);

export type ListProducts_ResponsePayload = z.infer<typeof listProducts_ResponsePayload>;
