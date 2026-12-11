import { z } from 'zod';
import { parseSignalCode } from '@iron-bro/db/safe';
import { PublicSignal_Schema, SignalId_Input_Schema } from './common';
import { SignalStatistics_Schema } from './statistics';
import { PerformanceScores_Schema } from '../performanceScores';

/** Accept a stable UUID, public editorial slug, or category/index display code. */
export const GetSignal_Input_Schema = z
    .object({
        id: z.union([
            SignalId_Input_Schema.shape.id,
            z.string().max(64).regex(/^[A-Z]{3}-0*[1-9][0-9]*$/).refine((value) => parseSignalCode(value) !== null),
            z
                .string()
                .min(1)
                .max(160)
                .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
        ]),
    })
    .strict();

export const GetSignal_Output_Schema = PublicSignal_Schema.safeExtend({
    statistics: SignalStatistics_Schema.safeExtend({ scores: PerformanceScores_Schema }).nullable(),
});

export type GetSignal_Input = z.input<typeof GetSignal_Input_Schema>;
export type GetSignal_Output = z.output<typeof GetSignal_Output_Schema>;
