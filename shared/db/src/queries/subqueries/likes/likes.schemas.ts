import { z } from 'zod';

import type { LikesMetadata_Subquery } from '../types.js';

export const artLikesMetadata_SubquerySchema = z.object({
    likesCount: z.number().int().min(0),
    isLikedByCurrentUser: z.boolean(),
}) satisfies z.ZodType<LikesMetadata_Subquery>;

export const productLikesMetadata_SubquerySchema = z.object({
    likesCount: z.number().int().min(0),
    isLikedByCurrentUser: z.boolean(),
}) satisfies z.ZodType<LikesMetadata_Subquery>;
