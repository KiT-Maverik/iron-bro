import { z } from 'zod';

import { dateTime } from './dateTime';
import { id } from './id';

export const logger = z.object({
    createdBy: z.string().nullish(),
    createdById: id.nullish(),
    createdAt: dateTime.nullish(),
    modifiedBy: z.string().nullish(),
    modifiedById: id.nullish(),
    modifiedAt: dateTime.nullish(),
});

export type Logger = z.infer<typeof logger>;
