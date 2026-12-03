import type { z } from 'zod';
import { PublicSignal_Schema, SignalId_Input_Schema } from './common';
import { SignalStatistics_Schema } from './statistics';

export const GetSignal_Input_Schema = SignalId_Input_Schema;

export const GetSignal_Output_Schema = PublicSignal_Schema.safeExtend({
    statistics: SignalStatistics_Schema,
});

export type GetSignal_Input = z.input<typeof GetSignal_Input_Schema>;
export type GetSignal_Output = z.output<typeof GetSignal_Output_Schema>;
