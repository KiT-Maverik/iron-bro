import { z } from 'zod';

/** Strict numeric enum, not an arbitrary positive integer or a string coercion. */
export const ReviewBatchSize_Schema = z.enum([10, 20, 30, 40, 50]);
export type ReviewBatchSize = z.infer<typeof ReviewBatchSize_Schema>;
