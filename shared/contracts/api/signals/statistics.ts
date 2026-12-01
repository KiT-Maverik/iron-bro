import { z } from 'zod';
import { reviewStatisticParameters } from '@art/db/safe';
import { GetSignal_Input_Schema } from './getSignal';

/** Counts are withheld below privacy thresholds; absence of a bucket does not mean zero. */
export const GetSignalStatistics_Input_Schema = GetSignal_Input_Schema;
export const GetSignalStatistics_Output_Schema = z.object({
    signalId: z.string(),
    available: z.boolean(),
    buckets: z.array(z.object({
        parameter: z.enum(reviewStatisticParameters),
        value: z.string(),
        count: z.number().int().nonnegative(),
    }).strict()),
}).strict();
export type GetSignalStatistics_Input = z.input<typeof GetSignalStatistics_Input_Schema>;
export type GetSignalStatistics_Output = z.output<typeof GetSignalStatistics_Output_Schema>;
