import { z } from 'zod';

/** Materialized report-derived scores. Negative values and fractional set means are valid. */
export const PerformanceScores_Schema = z
    .object({
        weight: z.number().finite(),
        rating: z.number().finite(),
        performanceScore: z.number().finite(),
        /** Null until at least twenty comparable human/agent verdict pairs. */
        concordance: z.number().finite().min(0).max(100).nullable().default(null),
    })
    .strict();

export type PerformanceScores = z.infer<typeof PerformanceScores_Schema>;

/** Null at the public response boundary denotes insufficient deliveries. */
export const PublicCardPerformance_Schema = z
    .object({
        served: z.number().int().nonnegative(),
        scores: PerformanceScores_Schema,
    })
    .strict();
export type PublicCardPerformance = z.infer<typeof PublicCardPerformance_Schema>;
