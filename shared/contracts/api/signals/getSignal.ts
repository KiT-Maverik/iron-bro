import { z } from 'zod';
import { PublicSignal_Schema } from './common';

export const GetSignal_Input_Schema = z.object({
    id: z.string().trim().min(1).max(128),
}).strict();

export const GetSignal_Output_Schema = PublicSignal_Schema;

export type GetSignal_Input = z.input<typeof GetSignal_Input_Schema>;
export type GetSignal_Output = z.output<typeof GetSignal_Output_Schema>;
