import { z } from 'zod';

import { User_Select_Schema } from '@schemas/safe';

import type { LoggerDisplayNames_Subquery } from '../types.js';

export const loggerDisplayNames_SubquerySchema = z.object({
    createdBy: User_Select_Schema.shape.displayName,
    modifiedBy: User_Select_Schema.shape.displayName,
}) satisfies z.ZodType<LoggerDisplayNames_Subquery>;
