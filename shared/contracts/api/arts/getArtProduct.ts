import type { z } from 'zod';

import { productLikesMetadata_SubquerySchema, productSummary_ProjectionSchema } from '@art/db/safe';

export const getArtProduct_ResponsePayload = productSummary_ProjectionSchema.and(productLikesMetadata_SubquerySchema);

export type GetArtProduct_ResponsePayload = z.infer<typeof getArtProduct_ResponsePayload>;
