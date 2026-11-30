import { z } from 'zod';

import { productLikesMetadata_SubquerySchema } from '@art/db/safe';
import type { ProductLike_Select } from '@art/db/safe';

export const productLikeState = productLikesMetadata_SubquerySchema;

export type ProductLikeState = z.infer<typeof productLikeState>;

export const ProductLike_GenericResponsePayload = z.object({
    id: z.uuid(),
    productId: z.uuid(),
    createdAt: z.iso.datetime(),
    createdById: z.uuid(),
}) satisfies z.ZodType<Omit<ProductLike_Select, 'createdAt'> & { createdAt: string }>;
