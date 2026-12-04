import { z } from 'zod';
import { SignalSetSummary_Schema } from '../api/sets';

export const GetSets_Input_Schema = z
    .object({})
    .strict()
    .describe('List curated cross-category Iron Bro signal sets; no category or project context required.');
export const GetSets_Output_Schema = z
    .object({
        sets: z
            .array(SignalSetSummary_Schema)
            .describe('Stable IDs, names and nullable descriptions of published sets, without membership arrays.'),
    })
    .strict()
    .describe('All published signal sets, each with a stable ID, name, and nullable description.');

export type GetSets_Input = z.input<typeof GetSets_Input_Schema>;
export type GetSets_Output = z.output<typeof GetSets_Output_Schema>;
