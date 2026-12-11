import { z } from 'zod';
import { signalConstraints, safeDisplayNamePattern, reviewProfileConstraints } from '@iron-bro/db/safe';
import { McpProjectContext_Schema } from './common';
import { ReviewBatchSize_Schema } from './reviewBatchSize';

/** Maximum choices per multi-select filter in a newly saved Review Profile.
 * It is a product/UI policy, not a PostgreSQL query limit.
 */
export const MULTI_SELECT_FILTER_THRESHOLD = 5;

// Existing profiles may contain larger lists; accept their stored configuration
// on read without silently truncating it. All newly saved revisions use the
// strict five-item schema below.
const LEGACY_PROFILE_SET_LIMIT = 50;
const LEGACY_PROFILE_TECHNOLOGY_LIMIT = 32;

const ProfileTechnologyValue_Schema = z.string().trim().min(1).max(128).regex(safeDisplayNamePattern);
const ProfileTechnologyFacet_Schema = z.union([
    z.array(ProfileTechnologyValue_Schema).max(MULTI_SELECT_FILTER_THRESHOLD),
    z.literal('withheld'),
]).optional();
const ReviewProfileProjectContext_Schema = McpProjectContext_Schema.safeExtend({
    languages: ProfileTechnologyFacet_Schema,
    frameworks: ProfileTechnologyFacet_Schema,
    runtimes: ProfileTechnologyFacet_Schema,
    ecosystems: ProfileTechnologyFacet_Schema,
    tools: ProfileTechnologyFacet_Schema,
    agentEnvironments: ProfileTechnologyFacet_Schema,
});

const ReviewProfileName_Schema = z.string().trim()
    .min(reviewProfileConstraints.name.minLength)
    .max(reviewProfileConstraints.name.maxLength)
    .regex(safeDisplayNamePattern);
const ReviewProfileDescription_Schema = z.string().trim()
    .min(reviewProfileConstraints.description.minLength)
    .max(reviewProfileConstraints.description.maxLength)
    .regex(safeDisplayNamePattern);

export const SamplingMode_Schema = z.enum(['random', 'balanced', 'unexplored', 'regression']);

const LegacyProfileTechnologyFacet_Schema = z.union([
    z.array(ProfileTechnologyValue_Schema).max(LEGACY_PROFILE_TECHNOLOGY_LIMIT),
    z.literal('withheld'),
]).optional();
const ReadReviewProfileProjectContext_Schema = McpProjectContext_Schema.safeExtend({
    languages: LegacyProfileTechnologyFacet_Schema,
    frameworks: LegacyProfileTechnologyFacet_Schema,
    runtimes: LegacyProfileTechnologyFacet_Schema,
    ecosystems: LegacyProfileTechnologyFacet_Schema,
    tools: LegacyProfileTechnologyFacet_Schema,
    agentEnvironments: LegacyProfileTechnologyFacet_Schema,
});

export const ReviewProfileConfig_Schema = z
    .object({
        categories: z.array(z.enum(signalConstraints.category.enum)).max(MULTI_SELECT_FILTER_THRESHOLD).optional()
            .describe('Problem categories (OR). Empty or omitted means any category.'),
        areas: z.array(z.enum(signalConstraints.areas.items.enum)).max(MULTI_SELECT_FILTER_THRESHOLD).optional()
            .describe('Review areas (OR). Empty or omitted means any area.'),
        setIds: z.array(z.uuid()).max(MULTI_SELECT_FILTER_THRESHOLD).optional()
            .describe('Public curated or owned private signal set UUIDs (OR). Empty or omitted means any set.'),
        architectureStyles: z
            .array(z.string().trim().min(1).max(128))
            .max(MULTI_SELECT_FILTER_THRESHOLD)
            .optional()
            .describe('Default architecture styles; inline arrays XOR-toggle values.'),
        projectContext: ReviewProfileProjectContext_Schema.optional().describe(
            'Partial defaults for six independent technology facets. Inline facet arrays XOR-toggle stored values; withheld is a scalar override.',
        ),
        defaultMode: SamplingMode_Schema.optional().describe(
            'Default strategy for sampled deliveries, not ordinary sequential retrieval.',
        ),
        defaultBatchSize: ReviewBatchSize_Schema.optional().describe(
            'Default size for start_review batches and authenticated signal pages; explicit batchSize or size overrides it.',
        ),
    })
    .strict()
    .describe('Private, partial reusable Review Profile filter defaults. No repository or source content.');

/** Read-only compatibility for older profiles containing up to the previous
 * thresholds. Editing such profiles requires reducing each list to five.
 */
export const ReadReviewProfileConfig_Schema = ReviewProfileConfig_Schema.safeExtend({
    categories: z.array(z.enum(signalConstraints.category.enum)).max(signalConstraints.category.enum.length).optional(),
    areas: z.array(z.enum(signalConstraints.areas.items.enum)).max(signalConstraints.areas.items.enum.length).optional(),
    setIds: z.array(z.uuid()).max(LEGACY_PROFILE_SET_LIMIT).optional(),
    architectureStyles: z.array(z.string().trim().min(1).max(128)).max(16).optional(),
    projectContext: ReadReviewProfileProjectContext_Schema.optional(),
});

export const ReviewProfile_Schema = z
    .object({
        id: z.uuid().describe('Owner-scoped UUID of this saved Review Profile.'),
        name: ReviewProfileName_Schema.describe('Private display name.'),
        description: ReviewProfileDescription_Schema.nullable().describe('Private optional description.'),
        revision: z.number().int().positive().describe('Revision for optimistic concurrency control.'),
        config: ReadReviewProfileConfig_Schema.optional().describe(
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
        name: ReviewProfileName_Schema.describe('Private profile display name.'),
        description: ReviewProfileDescription_Schema.nullable().optional().describe(
            'Optional private description; null clears it.',
        ),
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
