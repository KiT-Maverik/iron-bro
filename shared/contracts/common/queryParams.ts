import { z, type ZodType } from 'zod';

import { paginatorOptions, parsePaginatorLimit } from '@art/db/safe';

import type { Paginator_QueryParams, Paginator_QueryParams_Parsed } from '@art/db/safe/types';

export const paginator_QueryParams = z.object({
    offset: z.coerce.number<string>().int().nonnegative(),

    limit: z.enum(paginatorOptions.limit.strings).transform(parsePaginatorLimit),
}) satisfies ZodType<Paginator_QueryParams_Parsed, Paginator_QueryParams>;
