import { z } from 'zod';

/** Materialized report-derived scores. Negative values and fractional set means are valid. */
export const PerformanceScores_Schema = z
    .object({
        weight: z.number().finite(),
        rating: z.number().finite(),
        performanceScore: z.number().finite(),
    })
    .strict();

export type PerformanceScores = z.infer<typeof PerformanceScores_Schema>;
