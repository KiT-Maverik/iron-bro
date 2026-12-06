import { z } from 'zod';

import { technologyFacetKeys } from '@iron-bro/db/safe';
import type { ReportRequiredError } from '@iron-bro/db/safe';

/** Historical error projection retained for compatibility; v2 next_batch is report-gated. */
export const ReportRequired_Error_Schema = z
    .object({
        code: z
            .literal('REPORT_REQUIRED')
            .describe('Stable error code for a previously issued delivery awaiting its report.'),
        message: z.string().describe('Human-friendly reason the review cannot issue the next batch.'),
        agentInstructions: z
            .string()
            .describe('Instructions to explain reporting, privacy choices and next actions to the agent.'),
        pendingRequestId: z.uuid().describe('Earlier request UUID; reuse it when calling report.'),
        progress: z
            .object({
                total: z.number().int().nonnegative().describe('Total signals delivered in the earlier request.'),
                reported: z
                    .number()
                    .int()
                    .nonnegative()
                    .describe('Checks already reported, including skipped/withheld.'),
                remaining: z.number().int().nonnegative().describe('Checks still pending.'),
            })
            .strict()
            .describe('Progress on the earlier review.'),
        missingProjectContext: z
            .array(z.enum(technologyFacetKeys))
            .describe('Technology facets that still need explicit values or withheld.'),
        hasReporterProfile: z
            .boolean()
            .describe('Presence of the authenticated account reporter profile, including when free access is blocked.'),
        pendingChecks: z
            .array(
                z
                    .object({
                        signalId: z.string().min(1).describe('Previously delivered signal ID still awaiting a result.'),
                        name: z.string().describe('Signal name for recovering the task after context loss.'),
                        summary: z.string().describe('Short reminder of the risk the agent should investigate.'),
                    })
                    .strict(),
            )
            .describe('Remaining previously delivered checks; do not invent their IDs.'),
        nextAction: z
            .object({
                tool: z.literal('report').describe('Use the report tool to complete the earlier request.'),
                requestId: z.uuid().describe('The earlier request ID to pass to report.'),
            })
            .strict(),
    })
    .strict()
    .describe(
        'Compatibility projection of pending report work. In v2, recover the original requestId through get_pending_signals; never call a retired issuance tool or fabricate an outcome.',
    );

export const ReportRequiredDatabaseProjection: z.ZodType<ReportRequiredError> = ReportRequired_Error_Schema;

export type ReportRequired_Error = z.output<typeof ReportRequired_Error_Schema>;
