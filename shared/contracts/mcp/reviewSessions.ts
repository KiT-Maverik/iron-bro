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
        acceptedFindings: z
            .number()
            .int()
            .nonnegative()
            .describe(
                'Suspected findings accepted under a positive owner disposition, whether fixed now, scheduled or too costly.',
            ),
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

/**
 * Iron Bro 2.0 review-first wire protocol. Selection parameters exist only on
 * start_review; next_batch is intentionally scoped to a frozen review.
 */
export const EXPLICIT_REVIEW_SIGNAL_IDS_LIMIT = 100;
export const ExplicitReviewSignalIds_Schema = z.array(z.uuid()).min(1).max(EXPLICIT_REVIEW_SIGNAL_IDS_LIMIT);

export const StartReview_Input_Schema = McpSignalQuery_Schema.omit({ cursor: true, size: true })
    .safeExtend({
        idempotencyKey: McpIdempotencyKey_Schema.describe(
            'Unique UUID for an intentional review start; reuse identical key on transport retry.',
        ),
        signalIds: ExplicitReviewSignalIds_Schema.optional().describe(
            'Exact ordered list of 1–100 published catalog signal UUIDs; duplicates are removed by first occurrence. Alternative to legacy signalId; never combine the two. All IDs must satisfy supplied filters, profile and threshold policies or the whole start fails. Incompatible with sampling.',
        ),
        batchSize: ReviewBatchSize_Schema.optional().describe(
            'One of 10, 20, 30, 40, 50; default 10. Number of checks in one issued batch.',
        ),
        selectionLimit: z
            .number()
            .int()
            .positive()
            .max(20000)
            .optional()
            .describe('Maximum total frozen signals, NOT batch size.'),
        parallelAgents: z
            .number()
            .int()
            .min(1)
            .max(64)
            .optional()
            .describe('1 (default) is sequential; 2–64 creates distinct durable assignments.'),
        sampling: z
            .object({
                mode: z.enum(['random', 'balanced', 'unexplored', 'regression']).optional(),
                seed: z.string().trim().min(1).max(128).optional(),
            })
            .strict()
            .optional()
            .describe('Optional backend-owned seeded sampling strategy, gated by eligibility.'),
    })
    .superRefine((input, ctx) => {
        if (input.signalIds !== undefined && input.signalId !== undefined)
            ctx.addIssue({
                code: 'custom',
                path: ['signalIds'],
                message: 'signalIds and signalId are mutually exclusive',
            });
        if (input.signalIds !== undefined && input.sampling !== undefined)
            ctx.addIssue({
                code: 'custom',
                path: ['sampling'],
                message: 'Exact signalIds cannot be combined with sampling',
            });
    })
    .describe(
        'Create a frozen owner-scoped review once. Distributed start issues NO checks; each agent calls next_batch for its own assignment.',
    );

export const ReviewProgress_Schema = z
    .object({
        reviewSessionId: z.uuid(),
        status: z.enum(['open', 'completed', 'cancelled']),
        batchSize: ReviewBatchSize_Schema,
        total: z.number().int().nonnegative(),
        issued: z.number().int().nonnegative(),
        reported: z.number().int().nonnegative(),
        pending: z.number().int().nonnegative(),
        pendingDeliveries: z.number().int().nonnegative(),
        notIssued: z.number().int().nonnegative(),
        assignments: z.array(
            z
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
                    nextBatchAvailable: z
                        .boolean()
                        .describe('Whether this assignment can issue a new frozen batch now.'),
                })
                .strict(),
        ),
    })
    .strict()
    .describe(
        'Read-only counters, including pendingDeliveries for missing mandatory project context; no signal content or delivery requestIds.',
    );

export const StartReview_Output_Schema = z
    .object({
        mode: z.enum(['sequential', 'distributed']).describe('The immutable review execution mode.'),
        reviewSessionId: z.uuid().describe('Created owner-scoped logical review UUID.'),
        batchSize: ReviewBatchSize_Schema.describe('Frozen checks per delivery, strictly 10, 20, 30, 40 or 50.'),
        selectionCount: z.number().int().positive().describe('Frozen total checks selected for this review.'),
        requestId: z
            .uuid()
            .optional()
            .describe('Present only for initial sequential delivery; report by this requestId.'),
        signals: z.array(McpSignal_Schema).max(50).optional().describe('Present only for initial sequential delivery.'),
        assignments: z
            .array(
                z
                    .object({
                        agentAssignmentId: z.uuid(),
                        slot: z.number().int().positive(),
                        command: z
                            .string()
                            .min(1)
                            .describe(
                                'Copyable command with full review and assignment UUIDs; never contains a token.',
                            ),
                    })
                    .strict(),
            )
            .describe('Copyable assignment handles; empty in sequential reviews.'),
        progress: ReviewProgress_Schema.describe('Lightweight progress without signal or request IDs.'),
        sharePath: z.string().optional().describe('Optional unlisted share path for the session; keep private.'),
    })
    .strict()
    .describe('New review with either first sequential delivery or distributed assignment handles.');

export const NextBatch_Input_Schema = z
    .object({
        reviewSessionId: z.uuid().describe('Owner-scoped immutable review UUID.'),
        agentAssignmentId: z.uuid().optional().describe('REQUIRED in distributed mode; omit for sequential.'),
        idempotencyKey: McpIdempotencyKey_Schema.describe(
            'New issuance UUID; reuse identical key for network retries only.',
        ),
    })
    .strict()
    .describe('Issue the next frozen batch. Never repeat filters, thresholds, profile, batchSize or cursor.');

export const NextBatch_Output_Schema = z
    .object({
        status: z
            .enum(['delivery', 'complete'])
            .describe('Delivery issued or this assignment/review has reached the end.'),
        reviewSessionId: z.uuid().describe('Existing frozen review UUID.'),
        agentAssignmentId: z.uuid().optional().describe('Scoped assignment, present only in distributed mode.'),
        requestId: z.uuid().optional().describe('Original issued delivery report requestId, only for status delivery.'),
        signals: z.array(McpSignal_Schema).max(50).describe('The newly issued batch; [] on completion.'),
        progress: ReviewProgress_Schema.describe('Current owner-only review progress.'),
    })
    .strict()
    .describe('A real delivery, or a terminal completion with no new checks issued.');

export const GetCurrentReviewSession_Input_Schema = z
    .object({})
    .strict()
    .describe('Zero-argument current review lookup for the authenticated owner.');
export const GetCurrentReviewSession_Output_Schema = z
    .object({ review: ReviewProgress_Schema.nullable().describe('Open review summary or null if none.') })
    .strict()
    .describe('Owner-only status for at most one open review. No signal or request IDs.');

export const GetPendingSignals_Input_Schema = z
    .object({
        reviewSessionId: z.uuid().describe('Owner-scoped immutable review UUID.'),
        agentAssignmentId: z.uuid().optional().describe('Required for distributed reviews, forbidden for sequential.'),
    })
    .strict()
    .describe('Read already-issued pending signals without creating a delivery.');
export const GetPendingSignals_Output_Schema = z
    .object({
        reviewSessionId: z.uuid().describe('Owner-scoped immutable review UUID.'),
        agentAssignmentId: z.uuid().optional().describe('Assignment scope for distributed reviews.'),
        deliveries: z
            .array(
                z
                    .object({
                        requestId: z.uuid(),
                        signals: z.array(McpSignal_Schema).max(50),
                    })
                    .strict(),
            )
            .describe('Read-only pending signals grouped by original report requestId.'),
        nextStep: z.string().describe('Recovery guidance; does not issue new signals.'),
    })
    .strict()
    .describe('Pure read: previously issued, unreported checks grouped by their ORIGINAL report requestId.');

export const CloseReview_Input_Schema = z
    .object({
        reviewSessionId: z.uuid().describe('Owned review to close; explicit ID avoids closing an unrelated session.'),
        idempotencyKey: McpIdempotencyKey_Schema.describe(
            'Transport retries reuse the same key. A NEW deliberate call after the warning must use a new key; never automate consent.',
        ),
    })
    .strict()
    .describe('Deliberate close with technical retry identity; no confirmation flag.');
export const CloseReview_Output_Schema = GetReviewSession_Output_Schema.describe(
    'Closed review summary without invented skipped outcomes.',
);

export type StartReview_Input = z.input<typeof StartReview_Input_Schema>;
export type NextBatch_Input = z.input<typeof NextBatch_Input_Schema>;
export type GetCurrentReviewSession_Input = z.input<typeof GetCurrentReviewSession_Input_Schema>;
export type GetPendingSignals_Input = z.input<typeof GetPendingSignals_Input_Schema>;
export type CloseReview_Input = z.input<typeof CloseReview_Input_Schema>;
export const AnonymizeReviewSession_Input_Schema = z
    .object({
        reviewSessionId: z.uuid().describe('Only an owned completed or cancelled review; open reviews are refused.'),
        idempotencyKey: McpIdempotencyKey_Schema.describe(
            'Fresh UUID per intentional action; reuse only for transport retries.',
        ),
        authorizationToken: z
            .string()
            .regex(/^ibanon_[A-Za-z0-9_-]{43}$/)
            .optional()
            .describe(
                'One-time approval minted ONLY after the verified human independently enters their email OTP in the Iron Bro browser.',
            ),
    })
    .strict()
    .describe('Irreversibly detach closed-review data from its owner. Cannot be undone from the live system.');
export const AnonymizeReviewSession_Output_Schema = z
    .object({ status: z.literal('anonymized').describe('Confirmed detached from the live owner graph.') })
    .strict()
    .describe('Idempotent successful live review anonymization.');
export type AnonymizeReviewSession_Input = z.input<typeof AnonymizeReviewSession_Input_Schema>;
export type AnonymizeReviewSession_Output = z.output<typeof AnonymizeReviewSession_Output_Schema>;
