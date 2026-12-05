import { z } from 'zod';

/** Strict numeric enum, not an arbitrary positive integer or a string coercion. */
export const ReviewBatchSize_Schema = z.union([
    z.literal(10),
    z.literal(20),
    z.literal(30),
    z.literal(40),
    z.literal(50),
]);
export type ReviewBatchSize = z.infer<typeof ReviewBatchSize_Schema>;
