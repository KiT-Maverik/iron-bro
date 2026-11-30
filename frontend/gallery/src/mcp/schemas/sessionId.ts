import * as z from 'zod/v4';

export const Timestamp_Schema = z.coerce.number().int().nonnegative();
