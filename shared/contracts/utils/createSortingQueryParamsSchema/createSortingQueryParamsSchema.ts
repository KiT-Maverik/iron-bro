import { z } from 'zod';
import type { ZodType } from 'zod';

import type { LiteralStringTuple, OrderBy_Clause } from '@art/db/safe';

import { sortDirection_Backend_Schema } from '@common';

export const createSortingQueryParams_Schema = <TFields extends LiteralStringTuple>(fields: TFields) =>
    z.object({
        sortBy: z.enum(fields).optional(),
        sortDirection: sortDirection_Backend_Schema.optional(),
    }) satisfies ZodType<OrderBy_Clause>;
