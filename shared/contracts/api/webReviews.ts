import { z } from 'zod';
import { ReviewSessionSummary_Schema } from '../mcp/reviewSessions';

/** Browser review API: explicit projections and shared wire types, not database rows. */
export const WebReview_Schema = ReviewSessionSummary_Schema.safeExtend({
    name: z.string().nullable(),
    description: z.string().nullable(),
    createdTier: z.enum(['free', 'premium']),
    reviewProfileId: z.uuid().nullable(),
    hasShareLink: z.boolean(),
});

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

/** Successful browser code exchange and logout, without including account identity. */
export const WebLoginExchange_Output_Schema = z
    .object({
        token: z.string().regex(/^ibweb_[a-f0-9]{64}$/),
        expiresAt: z.iso.datetime(),
    })
    .strict();
export const WebLogout_Output_Schema = z.object({ loggedOut: z.literal(true) }).strict();

export type WebReview = z.output<typeof WebReview_Schema>;
export type WebReviewHistory_Output = z.output<typeof WebReviewHistory_Output_Schema>;
export type WebReviewDetail_Output = z.output<typeof WebReviewDetail_Output_Schema>;
export type WebReviewComparison_Output = z.output<typeof WebReviewComparison_Output_Schema>;
export type WebReviewSharing_Output = z.output<typeof WebReviewSharing_Output_Schema>;
export type WebMe_Output = z.output<typeof WebMe_Output_Schema>;
export type PublicReviewSummary_Output = z.output<typeof PublicReviewSummary_Output_Schema>;
export type ReviewCiResults_Output = z.output<typeof ReviewCiResults_Output_Schema>;
export type WebLoginExchange_Output = z.output<typeof WebLoginExchange_Output_Schema>;
export type WebLogout_Output = z.output<typeof WebLogout_Output_Schema>;
