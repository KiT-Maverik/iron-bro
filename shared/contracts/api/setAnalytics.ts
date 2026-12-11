import { z } from 'zod';
import { SignalStatistics_Schema } from './signals/statistics';
import { PerformanceScores_Schema } from './performanceScores';

/** null in the parent response denotes insufficient distinct MCP deliveries. */
export const SignalSetStatistics_Schema = z
    .object({
        /** Total distinct MCP deliveries explicitly issued using this set. */
        setDeliveries: z.number().int().nonnegative(),
        /** Aggregated lifetime performance of all signals belonging to the set. */
        memberPerformance: SignalStatistics_Schema,
        /** Arithmetic means of persisted member scores, including unreviewed members. */
        scores: PerformanceScores_Schema,
        issuedChecks: z.number().int().nonnegative(),
        checked: z.number().int().nonnegative().nullable(),
        suspected: z.number().int().nonnegative().nullable(),
        confirmed: z.number().int().nonnegative().nullable(),
        falsePositive: z.number().int().nonnegative().nullable(),
        confirmationRate: z.number().min(0).max(1).nullable(),
    })
    .strict();

export type SignalSetStatistics = z.infer<typeof SignalSetStatistics_Schema>;
