import { z } from 'zod';

import {
    ReviewReport_Schema,
    ReviewReportItem_Schema,
    SignalDelivery_Select_Schema,
    reviewSessionConstraints,
} from '@iron-bro/db/safe';
import type { SignalDelivery_Select } from '@iron-bro/db/safe';

import { McpProjectContext_Schema, McpTechnologyFacet_Schema } from './common';

/**
 * Agent-facing shape is representable as JSON Schema 2020-12.
 * The server must ALSO parse it through Report_Validation_Schema because
 * cross-field rules in the DB schema use custom Zod superRefine callbacks.
 */
export const ReportCheck_Schema = z
    .object({
        signalId: ReviewReportItem_Schema.shape.signalId.describe(
            'ID of a signal actually issued in the specified request. Never report an arbitrary catalog ID.',
        ),
        checkStatus: ReviewReportItem_Schema.shape.checkStatus.describe(
            'checked: inspected; skipped: not inspected; withheld: user declined to disclose the result. Never invent a check.',
        ),
        finding: ReviewReportItem_Schema.shape.finding.describe(
            'not-found, suspected or not-applicable when checked; skipped/withheld must match the check status.',
        ),
        userVerdict: ReviewReportItem_Schema.shape.userVerdict.describe(
            "Review owner assessment (coordinating human or authorized orchestrator) of a suspected finding, or skipped/withheld when not provided. Never substitute the reviewing agent's judgment or presume confirmation.",
        ),
        fixStatus: ReviewReportItem_Schema.shape.fixStatus.describe(
            'Disposition of a confirmed or trivial finding, or skipped/withheld. Do not claim a fix without evidence.',
        ),
        userNote: ReviewReportItem_Schema.shape.userNote.describe(
            'Brief factual owner-provided note for a suspected finding; use skipped/withheld when appropriate. Never include secrets, code, paths or company-identifying information.',
        ),
        signalFeedback: ReviewReportItem_Schema.shape.signalFeedback.describe(
            'Optional agent assessment of the SIGNAL INSTRUCTIONS, not the presence or validity of a code finding. Use ok, incorrect (factually wrong signal), incorrect-classification (wrong category or applicability), incomplete, unclear, duplicate, ai-slop, not-evaluated, or withheld. Omit if no informed assessment is available; never manufacture an opinion.',
        ),
        signalFeedbackNote: ReviewReportItem_Schema.shape.signalFeedbackNote.describe(
            'Optional private explanation (max 2000 characters) supporting signalFeedback. Must not contain code, secrets, repository paths or identifying information. Omit unless signalFeedback is supplied.',
        ),
    })
    .strict()
    .describe(
        'One signal report. Every submitted item must include all outcome fields, and only previously delivered signal IDs may be used.',
    );

export const Report_Input_Schema = z
    .object({
        requestId: ReviewReport_Schema.shape.requestId.describe(
            'UUID from a previous signal delivery that belongs to the authenticated user; never invent it.',
        ),
        checks: z
            .array(ReportCheck_Schema)
            .describe(
                'Partial or complete list of results for previously issued checks. Empty is valid when updating company or project context.',
            ),
        projectContext: McpProjectContext_Schema.describe(
            'Incremental updates to the six technology facets. Every missing facet must eventually be supplied or explicitly withheld for a complete free report.',
        ),
        company: z
            .string()
            .trim()
            .min(reviewSessionConstraints.company.minLength)
            .max(reviewSessionConstraints.company.maxLength)
            .optional()
            .describe(
                'Optional in a partial call; the human may explicitly provide a company name or "withheld". Ask permission, never infer employment or corporate endorsement. A company response is required to finish a free report.',
            ),
    })
    .strict()
    .describe(
        'Report verified checks and/or technology context for a previous request. Reporting improves signal usefulness statistics. Ask the human for permission; choose skipped/withheld honestly rather than manufacturing results. Repeat partial reports until complete.',
    );

/** Canonical runtime validator enforcing DB-authored report cross-field rules. */
export const Report_Validation_Schema = ReviewReport_Schema;

export const Report_Output_Schema = z
    .object({
        requestId: SignalDelivery_Select_Schema.shape.id.describe('UUID of the updated signal delivery (requestId).'),
        isReported: SignalDelivery_Select_Schema.shape.isReported.describe(
            'True only when all issued checks, all six technology facets and a company response (including withheld) have been recorded.',
        ),
        reportedChecks: z
            .number()
            .int()
            .nonnegative()
            .describe('Number of issued signals no longer awaiting a report.'),
        remainingChecks: z
            .number()
            .int()
            .nonnegative()
            .describe('Count of issued signal checks still awaiting a report.'),
        missingProjectContext: z
            .array(McpTechnologyFacet_Schema)
            .describe('Technology facets that still need an explicit value or withheld.'),
        missingCompany: z.boolean().describe('Whether the human still needs to provide a company name or withheld.'),
    })
    .strict()
    .describe(
        'Current report completion state. Partial reports are accepted and can be resumed using the same requestId.',
    );

// Schema/type alignment for the DB-maintained completion flag.
export const ReportCompletionFromDatabase: z.ZodType<SignalDelivery_Select['isReported']> =
    Report_Output_Schema.shape.isReported;

export type Report_Input = z.input<typeof Report_Input_Schema>;
export type Report_Output = z.output<typeof Report_Output_Schema>;
