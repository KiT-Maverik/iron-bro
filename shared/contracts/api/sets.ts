import { z } from 'zod';

/** Public identity only: membership arrays are not duplicated in list responses. */
export const SignalSetSummary_Schema = z.object({
    id: z.string().trim().min(1).max(128),
    name: z.string().trim().min(1).max(300),
    description: z.string().trim().min(1).max(8000).nullable(),
}).strict();

export const ListSignalSets_Output_Schema = z.object({
    sets: z.array(SignalSetSummary_Schema),
}).strict();

export type SignalSetSummary = z.infer<typeof SignalSetSummary_Schema>;
export type ListSignalSets_Output = z.output<typeof ListSignalSets_Output_Schema>;
