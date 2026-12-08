import { z } from 'zod';
import { ListSignalSets_Input_Schema, SignalSetSummary_Schema } from '../api/sets';

export const GetSets_Input_Schema = ListSignalSets_Input_Schema.omit({ limit: true, page: true }).describe(
    'Discover curated sets by optional type, category, area, languages and frameworks. Facet filters must match one member signal.',
);
export const GetSets_Output_Schema = z
    .object({
        sets: z
            .array(SignalSetSummary_Schema)
            .describe('Stable set IDs, slugs, types, names and nullable descriptions, without membership arrays.'),
    })
    .strict()
    .describe('Curated signal set identities matching all requested filters.');
export type GetSets_Input = z.input<typeof GetSets_Input_Schema>;
export type GetSets_Output = z.output<typeof GetSets_Output_Schema>;
