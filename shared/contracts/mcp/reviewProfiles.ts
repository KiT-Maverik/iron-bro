import { z } from 'zod';
import { signalConstraints, safeDisplayNamePattern } from '@iron-bro/db/safe';
import { McpProjectContext_Schema } from './common';
import { ReviewBatchSize_Schema } from './reviewBatchSize';

export const SamplingMode_Schema = z.enum(['random', 'balanced', 'unexplored', 'regression']);

export const ReviewProfileConfig_Schema = z
    .object({
        category: z
            .enum(signalConstraints.category.enum)
            .optional()
            .describe('Optional single problem category default.'),
        area: z.enum(signalConstraints.areas.items.enum).optional().describe('Optional single review area default.'),
        setId: z.uuid().optional().describe('Optional curated or authorized private set ID.'),
        architectureStyles: z
            .array(z.string().trim().min(1).max(128))
            .max(16)
            .optional()
            .describe('Default architecture styles; inline arrays XOR-toggle values.'),
        projectContext: McpProjectContext_Schema.optional().describe(
            'Partial defaults for six independent technology facets. Inline facet arrays XOR-toggle stored values; withheld is a scalar override.',
        ),
        defaultMode: SamplingMode_Schema.optional().describe(
            'Default strategy for sampled deliveries, not ordinary sequential retrieval.',
        ),
        defaultBatchSize: ReviewBatchSize_Schema.optional().describe(
            'Default checks per start_review batch (10, 20, 30, 40 or 50); explicit batchSize overrides it.',
        ),
    })
    .strict()
    .describe('Private, partial reusable Review Profile filter defaults. No repository or source content.');

/** Historical profiles may still contain the retired 1–10 defaultSize key. */
export function parseStoredReviewProfileConfig(raw: unknown) {
    if (raw !== null && typeof raw === 'object' && !Array.isArray(raw)) {
        const { defaultSize: _retiredPageSize, ...current } = raw as Record<string, unknown>;
        return ReviewProfileConfig_Schema.parse(current);
    }
    return ReviewProfileConfig_Schema.parse(raw);
}

export const ReviewProfile_Schema = z
    .object({
        id: z.uuid().describe('Owner-scoped UUID of this saved Review Profile.'),
        name: z.string().describe('Private display name.'),
        description: z.string().nullable().describe('Private optional description.'),
        revision: z.number().int().positive().describe('Revision for optimistic concurrency control.'),
        config: ReviewProfileConfig_Schema.optional().describe(
            'Full defaults only when a specific profile is requested or saved.',
        ),
        createdAt: z.iso.datetime().describe('Creation timestamp.'),
        updatedAt: z.iso.datetime().describe('Last modification timestamp.'),
    })
    .strict()
    .describe('Owner-visible Review Profile metadata; never a reporter profile.');

export const GetReviewProfiles_Input_Schema = z
    .object({
        profileId: z
            .uuid()
            .optional()
            .describe(
                'Optional exact profile ID. Omit to list names/IDs without full configs; include to see all values for XOR toggles.',
            ),
    })
    .strict()
    .describe('Read your own saved Review Profiles. No caller-supplied account ID.');

export const GetReviewProfiles_Output_Schema = z
    .object({
        profiles: z.array(ReviewProfile_Schema).describe('Owner-scoped private profiles. Empty when none are saved.'),
    })
    .strict()
    .describe('Private Review Profile list or exact profile details.');

export const SaveReviewProfile_Input_Schema = z
    .object({
        profileId: z.uuid().optional().describe('Omit to create a new profile; provide to replace a saved profile.'),
        expectedRevision: z
            .number()
            .int()
            .positive()
            .optional()
            .describe('Required when updating: reject concurrent edits if revision differs.'),
        name: z.string().trim().min(1).max(120).regex(safeDisplayNamePattern).describe('Private profile display name.'),
        description: z
            .string()
            .trim()
            .min(1)
            .max(500)
            .regex(safeDisplayNamePattern)
            .nullable()
            .optional()
            .describe('Optional private description; null clears it.'),
        config: ReviewProfileConfig_Schema.describe(
            'Whole replacement defaults. Arrays are saved literally; XOR applies later only when a signal request is made.',
        ),
    })
    .strict()
    .describe('Create or explicitly replace your own Premium Review Profile; no regular retrieval can change it.');

export const SaveReviewProfile_Output_Schema = z
    .object({
        profile: ReviewProfile_Schema.required({ config: true }).describe(
            'Persisted profile, including revision and exact saved defaults.',
        ),
    })
    .strict()
    .describe('Confirmation of an owner-authorized Premium profile change.');

export type GetReviewProfiles_Input = z.input<typeof GetReviewProfiles_Input_Schema>;
export type SaveReviewProfile_Input = z.input<typeof SaveReviewProfile_Input_Schema>;

export type GetReviewProfiles_Output = z.output<typeof GetReviewProfiles_Output_Schema>;
export type SaveReviewProfile_Output = z.output<typeof SaveReviewProfile_Output_Schema>;
