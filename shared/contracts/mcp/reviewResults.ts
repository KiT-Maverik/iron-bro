import { z } from 'zod';
import { ReviewSessionSummary_Schema } from './reviewSessions';
import { ReviewResultCheck_Schema, REVIEW_RESULTS_MAX_PAGE_SIZE } from '../api/reviewExport';

/** Strict, immutable, owner-only closed-review pagination. */
export const GetReviewSessionResults_Input_Schema = z
    .object({
        reviewSessionId: z.uuid(),
        page: z.number().int().min(1).max(10000).default(1),
        pageSize: z.number().int().min(1).max(REVIEW_RESULTS_MAX_PAGE_SIZE).default(50),
    })
    .strict();

export const GetReviewSessionResults_Output_Schema = z
    .object({
        review: ReviewSessionSummary_Schema.safeExtend({ status: z.enum(['completed', 'cancelled']) }),
        page: z.number().int().positive(),
        pageSize: z.number().int().positive(),
        total: z.number().int().nonnegative(),
        hasNextPage: z.boolean(),
        checks: z.array(ReviewResultCheck_Schema).max(REVIEW_RESULTS_MAX_PAGE_SIZE),
    })
    .strict();

export type GetReviewSessionResults_Input = z.input<typeof GetReviewSessionResults_Input_Schema>;
export type GetReviewSessionResults_Output = z.output<typeof GetReviewSessionResults_Output_Schema>;
