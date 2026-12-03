import { z } from 'zod';
import { ListSignalSets_Output_Schema } from '../api/sets';

export const GetSets_Input_Schema = z
    .object({})
    .strict()
    .describe('List curated cross-category Iron Bro signal sets; no category or project context required.');
export const GetSets_Output_Schema = ListSignalSets_Output_Schema.safeExtend({
    sets: ListSignalSets_Output_Schema.shape.sets.describe(
        'Stable IDs, names and nullable descriptions of published sets, without membership arrays.',
    ),
}).describe('All published signal sets, each with a stable ID, name, and nullable description.');

export type GetSets_Input = z.input<typeof GetSets_Input_Schema>;
export type GetSets_Output = z.output<typeof GetSets_Output_Schema>;
