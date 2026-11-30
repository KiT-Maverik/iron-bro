import { z } from 'zod';

import { artLikesMetadata_SubquerySchema } from '@art/db/safe';
import type { ArtLike_Select } from '@art/db/safe';

export const artLikeState = artLikesMetadata_SubquerySchema;

export type ArtLikeState = z.infer<typeof artLikeState>;

export const ArtLike_GenericResponsePayload = z.object({
    id: z.uuid(),
    artId: z.uuid(),
    createdAt: z.iso.datetime(),
    createdById: z.uuid(),
}) satisfies z.ZodType<Omit<ArtLike_Select, 'createdAt'> & { createdAt: string }>;
