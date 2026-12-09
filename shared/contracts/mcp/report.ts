import { z } from 'zod';

import { ReviewReport_Schema, ReviewReportItem_Schema, SignalDelivery_Select_Schema } from '@iron-bro/db/safe';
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
            'Review owner final disposition. Positive: fix-now, put-in-backlog, too-expensive-to-fix. Negative: false-positive, irrelevant, trivial, spam, not-worth-fixing. Use skipped for no owner verdict and withheld for explicitly undisclosed results. Do not infer this from the reviewing agent recommendation.',
        ),
        agentSuggestedVerdict: ReviewReportItem_Schema.shape.agentSuggestedVerdict.describe(
            'OPTIONAL, but REQUIRED for every checked suspected finding with a disclosed owner verdict. Give an independent, evidence-based POSITIVE recommendation BEFORE receiving the owner verdict: fix-now, put-in-backlog, or too-expensive-to-fix. Do not copy userVerdict, declare the finding confirmed, or infer its dismissal. Omit this field for skipped/withheld checks and checked not-found/not-applicable findings. When the owner withholds the verdict, the server stores no agent proposal. Negative owner verdicts are counted as disagreements with a positive agent recommendation in Consensus. Never invent cost or urgency evidence.',
        ),
        fixStatus: ReviewReportItem_Schema.shape.fixStatus.describe(
            'Actual resolution status: fixed, deferred or wont-fix for a positive owner disposition, otherwise skipped/withheld. A positive verdict never means a fix has already happened; do not claim a fix without evidence.',
        ),
        userNote: ReviewReportItem_Schema.shape.userNote.describe(
            'OPTIONAL short factual owner note for a suspected finding. Omit when not useful; never use skipped/withheld placeholders or include proprietary code, secrets, paths or identifiers.',
        ),
        signalFeedback: ReviewReportItem_Schema.shape.signalFeedback.describe(
            'REQUIRED independent assessment of the SIGNAL DOCUMENT (not the code finding): ok, incorrect, incorrect-classification, incomplete, unclear, duplicate, ai-slop, not-evaluated (not assessed), or withheld (no disclosure). Never invent an opinion.',
        ),
        modelProvenance: ReviewReportItem_Schema.shape.modelProvenance.describe(
            'OPTIONAL evidence-bearing provenance of THIS checked signal, not the whole repository. reviewingModel is the model actually inspecting the code; generatingModel is the original code generator; fixingModel requires a confirmed fix. Use a public model name with evidence (api-metadata, repository-metadata, owner-attested or agent-attested). These are submitted claims, NOT server-verified identities. codeOrigin may be human, ai, mixed or unknown; omit unknown model identities and never infer the generator from the reviewing agent or agentEnvironments. Never send private deployment identifiers. No withheld sentinel exists for optional provenance.',
        ),
        signalFeedbackNote: ReviewReportItem_Schema.shape.signalFeedbackNote.describe(
            'Optional private explanation (max 2000 characters) supporting signalFeedback. Must not contain code, secrets, repository paths or identifying information. Omit if no useful explanation is available.',
        ),
    })
    .strict()
    .describe(
        'One signal report. Every submitted item must include all outcome fields, and only previously delivered signal IDs may be used.',
    );

export const Report_Input_Schema = z
    .object({
        idempotencyKey: z
            .uuid()
            .optional()
            .describe(
                'Stable request retry key, mandatory for newly proposed ordinary withheld values. Use a new key only after explaining a warning to the owner.',
            ),
        requestId: ReviewReport_Schema.shape.requestId.describe(
            'UUID from a previous signal delivery that belongs to the authenticated user; never invent it.',
        ),
        checks: z
            .array(ReportCheck_Schema)
            .describe(
                'Partial or complete list of issued-check results. Empty is valid for a technology-context-only call.',
            ),
        securityAuthorizationToken: z
            .string()
            .min(1)
            .max(4096)
            .optional()
            .describe(
                'Optional one-hour JWT explicitly copied by the human from the authenticated category safeguard authorization page. Never include it in URLs or persist it in project files.',
            ),
        projectContext: McpProjectContext_Schema.required().describe(
            'REQUIRED on every report call: all six technology facets. Each must be a disclosed array or explicitly "withheld"; never infer undisclosed technology.',
        ),
    })
    .strict()
    .describe(
        'Report any subset of issued checks (including zero for a technology-context-only call), with all six technology facets on EVERY call. Every submitted check has explicit signalFeedback; agentSuggestedVerdict is conditionally required for checked suspected findings, and owner notes, feedback notes and per-check model provenance are optional. Withheld follows server warning semantics. Never send code, private project identifiers, secrets, personal information or internal tool names. Obtain consent; never invent findings. Retries are idempotent.',
    );

/** Canonical runtime validator enforcing DB-authored report cross-field rules. */
export const Report_Validation_Schema = ReviewReport_Schema.safeExtend({
    idempotencyKey: z.uuid().optional(),
});

export const Report_Output_Schema = z
    .object({
        requestId: SignalDelivery_Select_Schema.shape.id.describe('UUID of the updated signal delivery (requestId).'),
        isReported: SignalDelivery_Select_Schema.shape.isReported.describe(
            'True only when all issued checks and all six technology facets have been recorded.',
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
        acceptedSignalIds: z
            .array(z.uuid())
            .optional()
            .describe('Submitted checks accepted or already recorded; rejected checks are excluded.'),
        securityBlocked: z
            .object({
                code: z.literal('SECURITY_REPORTING_BLOCKED'),
                requestId: z.uuid(),
                signalIds: z.array(z.uuid()),
                authorizationPath: z.string(),
                agentInstructions: z.string().optional(),
            })
            .strict()
            .optional()
            .describe(
                'Safeguarded category checks blocked without a valid scoped owner-issued grant. No protected results were stored.',
            ),
        missingProjectContext: z
            .array(McpTechnologyFacet_Schema)
            .describe('Technology facets that still need an explicit value or withheld.'),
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
