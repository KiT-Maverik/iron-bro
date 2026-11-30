import { z } from 'zod';

import { productSummary_ProjectionSchema, productLikesMetadata_SubquerySchema } from '@art/db/safe';

export const listArtProducts_ProductResponse = productSummary_ProjectionSchema.and(productLikesMetadata_SubquerySchema);

export const listArtProducts_ResponsePayload = z.array(listArtProducts_ProductResponse);

export type ListArtProducts_ResponsePayload = z.infer<typeof listArtProducts_ResponsePayload>;
