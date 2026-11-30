import { z } from 'zod';

import type { ApiErrorCode } from '../types/errors';

export const apiError = z.object({
    error: z.string(),
    code: z.string() as z.ZodType<ApiErrorCode>,
    filterableFields: z.array(z.string()).optional(),
    sortableFields: z.array(z.string()).optional(),
});

export type ApiErrorResponse = z.infer<typeof apiError>;
