import { z } from 'zod';
import { ReviewSessionSummary_Schema } from './reviewSessions';
import { ReviewResultCheck_V2_Schema, REVIEW_RESULTS_MAX_PAGE_SIZE } from '../api/reviewExport';

/** Strict, immutable, owner-only closed-review pagination. */
export const GetReviewSessionResults_Input_Schema = z
    .object({
        reviewSessionId: z
            .uuid()
            .describe('Owned completed/cancelled review session UUID; never a delivery request ID.'),
        page: z.number().int().min(1).max(20000).default(1).describe('One-indexed results page; defaults to 1.'),
        pageSize: z
            .number()
            .int()
            .min(1)
            .max(REVIEW_RESULTS_MAX_PAGE_SIZE)
            .default(50)
            .describe('Checks per results page, default 50, maximum 200.'),
    })
    .strict()
    .describe('Owner-only read of previously issued checks in a closed review; no counter changes.');

export const GetReviewSessionResults_Output_Schema = z
    .object({
        review: ReviewSessionSummary_Schema.safeExtend({ status: z.enum(['completed', 'cancelled']) }).describe(
            'Existing closed review summary and observed-v1 statistics.',
        ),
        page: z.number().int().positive().describe('One-indexed returned page.'),
        pageSize: z.number().int().positive().describe('Requested page size used for slicing checks.'),
        total: z
            .number()
            .int()
            .nonnegative()
            .describe('Full number of persisted checks, including pending, withheld and skipped.'),
        hasNextPage: z.boolean().describe('Whether another page of this closed review exists.'),
        checks: z
            .array(ReviewResultCheck_V2_Schema)
            .max(REVIEW_RESULTS_MAX_PAGE_SIZE)
            .describe(
                'Original check outcomes in deterministic issued delivery order, with issued revision attribution.',
            ),
    })
    .strict()
    .describe('Immutable owner-only closed review results page; no changes to statistics or delivery counters.');

export type GetReviewSessionResults_Input = z.input<typeof GetReviewSessionResults_Input_Schema>;
export type GetReviewSessionResults_Output = z.output<typeof GetReviewSessionResults_Output_Schema>;
