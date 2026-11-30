import type { z } from 'zod';

import { Art_Response_Schema } from '@art/db/safe';
import {
    artStakeholders_SubquerySchema,
    artLikesMetadata_SubquerySchema,
    loggerDisplayNames_SubquerySchema,
} from '@art/db/safe';

export const Art_GenericResponsePayload = Art_Response_Schema.omit({
    authorId: true,
    ownerId: true,
})
    .and(artStakeholders_SubquerySchema)
    .and(artLikesMetadata_SubquerySchema)
    .and(loggerDisplayNames_SubquerySchema);

export type Art_GenericResponsePayload = z.infer<typeof Art_GenericResponsePayload>;
