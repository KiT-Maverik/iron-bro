import { z } from 'zod';
import { AppliedThresholds_Schema } from './thresholds';
import { ReviewBatchSize_Schema } from './reviewBatchSize';
import { McpSignal_Schema } from './common';
import { McpSignalQuery_Schema, McpSignalDelivery_Schema, McpIdempotencyKey_Schema } from './common';

export const GetReviewSignals_Input_Schema = McpSignalQuery_Schema.safeExtend({
    idempotencyKey: McpIdempotencyKey_Schema,
    batchSize: ReviewBatchSize_Schema.optional().describe(
        'Fixed signals per delivery; defaults to 10 when creating a review. Ignored on continuation; frozen session value is authoritative.',
    ),
    selectionLimit: z
        .number()
        .int()
        .positive()
        .max(20000)
        .optional()
        .describe('Optional cap on the entire frozen selection, not a batch size. Only used when creating a review.'),
    reviewSessionId: z
        .union([z.literal('new'), z.uuid()])
        .describe(
            'REQUIRED: "new" starts a logical review with its first nonempty delivery; an existing UUID resumes your owned OPEN review. Never silently create from a nonexistent UUID.',
        ),
}).describe('Get a delivery within a durable Free or Premium review, subject to the standard Free reporting rule.');

export const GetReviewSignals_Output_Schema = McpSignalDelivery_Schema.safeExtend({
    signals: z
        .array(McpSignal_Schema)
        .max(50)
        .describe('One actual delivery of up to the frozen review batchSize, not the entire selection.'),
    thresholds: AppliedThresholds_Schema.optional().describe(
        'Present for verified Premium review batches; never for Free.',
    ),
    reviewSessionId: z.uuid().describe('Logical multi-batch review UUID, distinct from report requestId.'),
    sharePath: z
        .string()
        .optional()
        .describe(
            'Unlisted share capability path returned only when a new link-sharing review is created; keep it securely.',
        ),
}).describe(
    'Signals and both logical reviewSessionId and delivery requestId. Every Free batch still requires one completed report.',
);

export const ReviewSessionSummary_Schema = z
    .object({
        reviewSessionId: z.uuid().describe('Logical review UUID.'),
        status: z
            .enum(['open', 'completed', 'cancelled'])
            .describe('Lifecycle state; completed reviews cannot accept more deliveries.'),
        visibility: z.enum(['private', 'unlisted']).describe('Private is never implicitly published upon downgrade.'),
        createdAt: z.iso.datetime().describe('When the logical review was created.'),
        completedAt: z.iso.datetime().nullable().describe('Completion timestamp, null while open or cancelled.'),
        issuedDeliveries: z.number().int().nonnegative().describe('Number of issued batches.'),
        issuedChecks: z
            .number()
            .int()
            .nonnegative()
            .describe('Total issued checks across all batches, including repeated signal IDs.'),
        uniqueSignals: z.number().int().nonnegative().describe('Distinct signal IDs across all batches.'),
        checked: z.number().int().nonnegative().describe('Checks actually inspected.'),
        skipped: z.number().int().nonnegative().describe('Checks explicitly skipped.'),
        withheld: z
            .number()
            .int()
            .nonnegative()
            .describe('Checks explicitly withheld with consent, not passing findings.'),
        pending: z.number().int().nonnegative().describe('Unreported checks.'),
        notFound: z.number().int().nonnegative().describe('Actually checked with no issue found.'),
        suspected: z.number().int().nonnegative().describe('Agent-suspected findings, not confirmed human verdicts.'),
        notApplicable: z
            .number()
            .int()
            .nonnegative()
            .describe('Inspected but inapplicable checks excluded from the score denominator.'),
        humanConfirmed: z.number().int().nonnegative().describe('Checks explicitly confirmed by a human.'),
        coverage: z
            .number()
            .min(0)
            .max(1)
            .nullable()
            .describe('Checked / issued checks; null when no checks were issued.'),
        disclosureCompletion: z
            .number()
            .min(0)
            .max(1)
            .nullable()
            .describe('Reported (checked, skipped or withheld) / issued checks; null when none issued.'),
        score: z
            .number()
            .min(0)
            .max(100)
            .nullable()
            .describe(
                'Observed-v1 % of actual inspected not-found among not-found + suspected. Null with zero denominator; NOT repository quality certification.',
            ),
        scoreVersion: z
            .literal('observed-v1')
            .describe('Version of transparent observed-check pass-rate scoring policy.'),
        scoreNumerator: z.number().int().nonnegative().describe('Inspected checks with finding=not-found.'),
        scoreDenominator: z
            .number()
            .int()
            .nonnegative()
            .describe('Inspected checks with finding=not-found or suspected.'),
    })
    .strict()
    .describe('Owner-scoped self-reported review metrics. The caller chooses CI thresholds and audit scope.');

export const GetReviewSession_Input_Schema = z
    .object({
        reviewSessionId: z.uuid().describe('Your logical review UUID, not a signal-delivery requestId.'),
    })
    .strict()
    .describe('Read the status and observed metrics of one of your own reviews.');
export const GetReviewSession_Output_Schema = z
    .object({
        review: ReviewSessionSummary_Schema.describe('Authenticated owner-only review metrics.'),
    })
    .strict()
    .describe('Machine-readable review results suitable for caller-defined CI thresholds; no universal pass/fail.');

export const CompleteReviewSession_Input_Schema = z
    .object({
        reviewSessionId: z.uuid().describe('Review UUID to finalize; repeated completion is idempotent.'),
    })
    .strict()
    .describe(
        'Finalize your logical review. Outstanding Free deliveries MUST be fully reported first; Premium pending results remain distinct and never count as passing. Finalization blocks subsequent reports to freeze the score.',
    );
export const CompleteReviewSession_Output_Schema = GetReviewSession_Output_Schema.describe(
    'Finalized, immutable observed review summary; score may be null.',
);

export type GetReviewSignals_Input = z.input<typeof GetReviewSignals_Input_Schema>;
export type GetReviewSession_Input = z.input<typeof GetReviewSession_Input_Schema>;
export type CompleteReviewSession_Input = z.input<typeof CompleteReviewSession_Input_Schema>;

export type GetReviewSignals_Output = z.output<typeof GetReviewSignals_Output_Schema>;
export type GetReviewSession_Output = z.output<typeof GetReviewSession_Output_Schema>;
export type CompleteReviewSession_Output = z.output<typeof CompleteReviewSession_Output_Schema>;
