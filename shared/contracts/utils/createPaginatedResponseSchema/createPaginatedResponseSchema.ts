import { z } from 'zod';

import { paginator_ResponseSchema } from '@common';

export const createPaginatedResponseSchema = <T extends z.ZodTypeAny>(item: T) =>
    z
        .object({
            content: z.array(item),
        })
        .and(paginator_ResponseSchema);
