import { z } from 'zod';

import { paginator_ClientView_Schema } from '@common';

export const createPaginatedClientViewSchema = <T extends z.ZodTypeAny>(item: T) =>
    z
        .object({
            content: z.array(item),
        })
        .and(paginator_ClientView_Schema);
