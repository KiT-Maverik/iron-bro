import { z } from 'zod';
import {
    CatalogMultiFilter_Schema,
    CatalogApplicabilityFilter_Schema,
    catalogEnumFilterSchema,
} from './catalogMultiFilter';
import { PublicSignalSummary_Schema } from './signals/common';
import { PagePaginationQuery_Schema } from './pagination';
import { SignalSetStatistics_Schema } from './setAnalytics';
import { PublicCardPerformance_Schema } from './performanceScores';
import { signalConstraints, signalCategoryCodeValues, signalSetTypeValues } from '@iron-bro/db/safe';
export { signalSetTypeValues } from '@iron-bro/db/safe';
export type { SignalSetType } from '@iron-bro/db/safe';

/** Public identity: membership arrays are not duplicated in list responses. */
export const SignalSetSummary_Schema = z
    .object({
        id: z.uuid(),
        slug: z
            .string()
            .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
            .max(160),
        name: z.string().trim().min(1).max(300),
        description: z.string().trim().min(1).max(8000).nullable(),
        type: z.enum(signalSetTypeValues),
    })
    .strict();

/** The directory has bounded pages; all facets are derived from current membership. */
export const ListSignalSets_Input_Schema = z
    .object({
        ...PagePaginationQuery_Schema.shape,
        type: z.enum(signalSetTypeValues).optional().describe('Optional editorial signal set type.'),
        category: catalogEnumFilterSchema(signalCategoryCodeValues)
            .optional()
            .describe('Comma-separated signal problem categories.'),
        area: catalogEnumFilterSchema(signalConstraints.areas.items.enum)
            .optional()
            .describe('Comma-separated review areas.'),
        architectureStyles: CatalogApplicabilityFilter_Schema.optional().describe(
            'Optional comma-separated architecture styles; agnostic is exclusive.',
        ),
        languages: CatalogApplicabilityFilter_Schema.optional().describe('Comma-separated programming languages.'),
        frameworks: CatalogApplicabilityFilter_Schema.optional().describe('Comma-separated frameworks.'),
        runtimes: CatalogMultiFilter_Schema.optional().describe('Optional comma-separated runtime environments.'),
        ecosystems: CatalogMultiFilter_Schema.optional().describe('Optional comma-separated technology ecosystems.'),
        tools: CatalogMultiFilter_Schema.optional().describe('Optional comma-separated development tools.'),
        agentEnvironments: CatalogMultiFilter_Schema.optional().describe(
            'Optional comma-separated AI agent environments.',
        ),
        sortBy: z
            .enum(['weight', 'rating', 'performanceScore', 'consensusScore'])
            .optional()
            .describe('Public sort by a materialized member-average score; omitted means alphabetical by name.'),
        sortOrder: z.enum(['asc', 'desc']).optional().describe('Direction for score sorting; ignored without sortBy.'),
    })
    .strict();
export const SignalSetDirectoryEntry_Schema = SignalSetSummary_Schema.safeExtend({
    signalCount: z.number().int().nonnegative(),
    performance: PublicCardPerformance_Schema.nullable(),
    categories: z.array(z.string().min(1)),
    areas: z.array(z.string().min(1)),
    architectureStyles: z.array(z.string().min(1)),
    languages: z.array(z.string().min(1)),
    frameworks: z.array(z.string().min(1)),
    runtimes: z.array(z.string().min(1)),
    ecosystems: z.array(z.string().min(1)),
    tools: z.array(z.string().min(1)),
    agentEnvironments: z.array(z.string().min(1)),
}).strict();

export const ListSignalSets_Output_Schema = z
    .object({
        sets: z.array(SignalSetDirectoryEntry_Schema),
        totalCount: z.number().int().nonnegative(),
    })
    .strict();

/** Accept canonical public slugs and legacy UUID deep links. */
export const GetSignalSet_Input_Schema = z
    .object({
        id: z.union([
            z.uuid(),
            z
                .string()
                .min(1)
                .max(160)
                .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
        ]),
    })
    .strict();

export const GetSignalSet_Output_Schema = SignalSetSummary_Schema.safeExtend({
    signalCount: z.number().int().nonnegative(),
    areas: z.array(z.enum(signalConstraints.areas.items.enum)),
    categories: z.array(
        z
            .object({
                category: z.enum(signalConstraints.category.enum),
                count: z.number().int().positive(),
            })
            .strict(),
    ),
    signals: z.array(PublicSignalSummary_Schema),
    statistics: SignalSetStatistics_Schema.nullable(),
}).strict();

export type GetSignalSet_Input = z.infer<typeof GetSignalSet_Input_Schema>;
export type GetSignalSet_Output = z.infer<typeof GetSignalSet_Output_Schema>;

export type SignalSetSummary = z.infer<typeof SignalSetSummary_Schema>;
export type SignalSetDirectoryEntry = z.infer<typeof SignalSetDirectoryEntry_Schema>;
export type ListSignalSets_Input = z.input<typeof ListSignalSets_Input_Schema>;
export type ListSignalSets_Output = z.output<typeof ListSignalSets_Output_Schema>;
