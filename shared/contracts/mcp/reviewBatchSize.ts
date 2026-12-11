import { z } from 'zod';
import { reviewBatchSizes, type ReviewBatchSize } from '@iron-bro/db/safe';

/** Single DB-owned numeric domain; no string coercion or arbitrary integers. */
export const ReviewBatchSize_Schema = z.union([
    z.literal(reviewBatchSizes[0]),
    z.literal(reviewBatchSizes[1]),
    z.literal(reviewBatchSizes[2]),
    z.literal(reviewBatchSizes[3]),
    z.literal(reviewBatchSizes[4]),
]);
export type { ReviewBatchSize };
