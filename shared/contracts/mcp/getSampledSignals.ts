import { z } from 'zod';
import { McpSignalQuery_Schema, McpIdempotencyKey_Schema } from './common';
import { GetReviewSignals_Output_Schema } from './reviewSessions';
import { SamplingMode_Schema } from './reviewProfiles';
import { ReviewBatchSize_Schema } from './reviewBatchSize';

export const GetSampledSignals_Input_Schema = McpSignalQuery_Schema.omit({ cursor: true })
    .safeExtend({
        idempotencyKey: McpIdempotencyKey_Schema,
        batchSize: ReviewBatchSize_Schema.optional().describe(
            'Strict numeric batch size: 10, 20, 30, 40 or 50 signals per delivery. Default 10 at review creation.',
        ),
        selectionLimit: z
            .number()
            .int()
            .positive()
            .max(20000)
            .optional()
            .describe('Optional total cap on frozen candidates, independent from batchSize.'),
        reviewSessionId: z
            .union([z.literal('new'), z.uuid()])
            .describe('Required logical review UUID or "new"; Premium-only.'),
        mode: SamplingMode_Schema.optional().describe(
            'Explicit scalar selection mode overrides saved profile defaultMode, or defaults to random.',
        ),
        seed: z
            .string()
            .trim()
            .min(1)
            .max(128)
            .optional()
            .describe(
                'Optional deterministic seed for a frozen candidate and history snapshot; not a network idempotency key.',
            ),
    })
    .describe('Premium-only sampled signals from the same filtered universe; separate from sequential pagination.');

export const GetSampledSignals_Output_Schema = GetReviewSignals_Output_Schema.safeExtend({
    sampling: z
        .object({
            requestedMode: SamplingMode_Schema.describe('Requested/profile mode.'),
            effectiveMode: SamplingMode_Schema.describe(
                'Actual mode used; may fall back to random when insufficient history or bucket diversity.',
            ),
            seed: z.string().describe('Seed used to select this batch.'),
            candidateCount: z
                .number()
                .int()
                .nonnegative()
                .describe('Number of signals matching effective filters before current-review exclusions.'),
            eligibleCount: z.number().int().nonnegative().describe('Number remaining for this selection.'),
            excludedCount: z
                .number()
                .int()
                .nonnegative()
                .describe('Already-issued signals excluded in this logical review; regression can reissue.'),
            fallbackReason: z.string().nullable().describe('Honest explanation of an algorithm fallback, or null.'),
        })
        .strict()
        .describe('Selection provenance; repeatability requires an unchanged candidate and history snapshot.'),
}).describe('Premium sampled delivery; each check and issuance count is persisted transactionally.');

export type GetSampledSignals_Input = z.input<typeof GetSampledSignals_Input_Schema>;

export type GetSampledSignals_Output = z.output<typeof GetSampledSignals_Output_Schema>;
