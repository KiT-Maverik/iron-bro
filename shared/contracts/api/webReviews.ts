import { z } from 'zod';
import { technologyFacetKeys, safeDisplayNamePattern } from '@iron-bro/db/safe';
import { ReviewSessionSummary_Schema } from '../mcp/reviewSessions';
import { ContributionEntitlement_Output_Schema } from '../mcp/contributionEntitlement';

/** Browser review API: explicit projections and shared wire types, not database rows. */
export const WebReview_Schema = ReviewSessionSummary_Schema.safeExtend({
    name: z.string().nullable(),
    description: z.string().nullable(),
    createdTier: z.enum(['free', 'premium']),
    reviewProfileId: z.uuid().nullable(),
    hasShareLink: z.boolean(),
});

/** Names and IDs for the searchable Review Profile Signal Sets multiselect. */
export const ReviewProfileSetOptions_Output_Schema = z.object({
    sets: z.array(z.object({
        id: z.uuid(),
        name: z.string(),
        source: z.enum(['public', 'private']),
    }).strict()),
}).strict();
export type ReviewProfileSetOption = z.output<typeof ReviewProfileSetOptions_Output_Schema>['sets'][number];

/** Owner-authenticated, read-only suggestions from public signal technology facets. */
export const ReviewProfileTechnologyOptions_Query_Schema = z.object({
    facet: z.enum(technologyFacetKeys),
    query: z.string().trim().min(3).max(128).regex(safeDisplayNamePattern),
}).strict();
export const ReviewProfileTechnologyOptions_Output_Schema = z.object({
    options: z.array(z.string().min(1).max(128)).max(20),
}).strict();


/** Authenticated owner-only status; never includes selected signals or private report contents. */
export const WebAccess_Output_Schema = ContributionEntitlement_Output_Schema;

export const WebReviewAssignmentProgress_Schema = z
    .object({
        agentAssignmentId: z.uuid(),
        slot: z.number().int().positive(),
        status: z.enum(['not_started', 'in_progress', 'completed']),
        assignedSignals: z.number().int().nonnegative(),
        issued: z.number().int().nonnegative(),
        reported: z.number().int().nonnegative(),
        pending: z.number().int().nonnegative(),
        pendingDeliveries: z.number().int().nonnegative(),
        notIssued: z.number().int().nonnegative(),
        canIssueNext: z.boolean(),
    })
    .strict();
export const WebReviewProgress_Schema = z
    .object({
        reviewSessionId: z.uuid(),
        status: z.enum(['open', 'completed', 'cancelled']),
        batchSize: z.number().int().positive(),
        total: z.number().int().nonnegative(),
        issued: z.number().int().nonnegative(),
        reported: z.number().int().nonnegative(),
        pending: z.number().int().nonnegative(),
        pendingDeliveries: z.number().int().nonnegative(),
        notIssued: z.number().int().nonnegative(),
        assignments: z.array(WebReviewAssignmentProgress_Schema),
    })
    .strict();
export const WebReviewProgress_Output_Schema = z.object({ progress: WebReviewProgress_Schema }).strict();
export const WebCurrentReviewProgress_Output_Schema = z
    .object({ review: WebReviewProgress_Schema.nullable() })
    .strict();
export type WebReviewProgress = z.output<typeof WebReviewProgress_Schema>;

export const WebReviewHistory_Output_Schema = z.object({ reviews: z.array(WebReview_Schema) }).strict();
export const WebReviewDetail_Output_Schema = z.object({ review: WebReview_Schema }).strict();
export const WebReviewComparison_Output_Schema = z
    .object({
        left: ReviewSessionSummary_Schema,
        right: ReviewSessionSummary_Schema,
        scoreDelta: z.number().nullable(),
        coverageDelta: z.number().nullable(),
        checkedDelta: z.number().int(),
        suspectedDelta: z.number().int(),
        caveat: z.string(),
    })
    .strict();
export const WebReviewSharing_Output_Schema = z
    .object({
        sharing: z.boolean(),
        sharePath: z.string().nullable(),
    })
    .strict();
export const WebMe_Output_Schema = z.object({ premium: z.boolean() }).strict();

/** Public capability endpoint deliberately omits review identity and visibility. */
export const PublicReviewSummary_Output_Schema = ReviewSessionSummary_Schema.omit({
    reviewSessionId: true,
    visibility: true,
}).strict();

/** CI result endpoint includes the owner-visible metrics, never its bearer credential. */
export const ReviewCiResults_Output_Schema = z
    .object({
        state: z.enum(['incomplete', 'completed_no_score', 'completed_scored']),
        review: ReviewSessionSummary_Schema,
    })
    .strict();

export type WebReview = z.output<typeof WebReview_Schema>;
export type WebReviewHistory_Output = z.output<typeof WebReviewHistory_Output_Schema>;
export type WebReviewDetail_Output = z.output<typeof WebReviewDetail_Output_Schema>;
export type WebReviewComparison_Output = z.output<typeof WebReviewComparison_Output_Schema>;
export type WebReviewSharing_Output = z.output<typeof WebReviewSharing_Output_Schema>;
export type WebMe_Output = z.output<typeof WebMe_Output_Schema>;
export type PublicReviewSummary_Output = z.output<typeof PublicReviewSummary_Output_Schema>;
export type ReviewCiResults_Output = z.output<typeof ReviewCiResults_Output_Schema>;
