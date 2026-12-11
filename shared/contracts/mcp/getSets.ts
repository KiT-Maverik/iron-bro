import { z } from 'zod';
import { ListSignalSets_Input_Schema, SignalSetSummary_Schema } from '../api/sets';
import { signalCategoryCodeValues, signalConstraints } from '@iron-bro/db/safe';

/**
 * MCP get_sets keeps its original scalar contract. The public web directory
 * accepts multi-value facets, but must not widen the agent tool implicitly.
 */
export const GetSets_Input_Schema = ListSignalSets_Input_Schema.pick({
    type: true,
    category: true,
    area: true,
    languages: true,
    frameworks: true,
    sortBy: true,
    sortOrder: true,
})
    .extend({
        category: z.enum(signalCategoryCodeValues).optional().describe('Optional signal problem category.'),
        area: z.enum(signalConstraints.areas.items.enum).optional().describe('Optional review area.'),
        languages: z.string().trim().min(1).max(128).optional().describe('Optional programming language.'),
        frameworks: z.string().trim().min(1).max(128).optional().describe('Optional framework.'),
    })
    .describe(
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
