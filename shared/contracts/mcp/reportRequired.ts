import { z } from 'zod';

import { technologyFacetKeys } from '@iron-bro/db/safe';
import type { ReportRequiredError } from '@iron-bro/db/safe';

/** A blocked free request is an MCP tool error, not a successful signal delivery. */
export const ReportRequired_Error_Schema = z
    .object({
        code: z.literal('REPORT_REQUIRED').describe('Stable error code for a pending free review.'),
        message: z.string().describe('Human-friendly reason the free get_signals call is blocked.'),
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
        missingCompany: z.boolean().describe('Whether a company response (name or withheld) remains missing.'),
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
        'Machine-readable recovery information returned when get_signals cannot issue another free delivery. Show the missing work to the human, request permission, and use skipped or withheld when appropriate.',
    );

export const ReportRequiredDatabaseProjection: z.ZodType<ReportRequiredError> = ReportRequired_Error_Schema;

export type ReportRequired_Error = z.output<typeof ReportRequired_Error_Schema>;
