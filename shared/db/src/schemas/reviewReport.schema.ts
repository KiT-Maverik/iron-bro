import { z } from 'zod';

import { reportDisclosureValue } from '../constants/reviewSession.constraints.js';
import { reviewCheckConstraints, reportedCheckStatuses } from '../constants/reviewCheck.constraints.js';
import { technologyFacetKeys } from '../constants/signal.constraints.js';
import { containsLikelyPrivateContent } from './disclosureSafety.js';
import { CheckModelProvenance_Schema } from './modelProvenance.schema.js';

/**
 * MCP reports may submit subsets of the issued signal checks. Every call must
 * disclose ALL six technology facets (or explicitly 'withheld');
 * every submitted check must disclose its own outcome and signal feedback.
 */
/** Bound free-text facets to prevent oversized report and signal-filter payloads. */
export const ReviewReportFacet_Schema = z.union([
    // This shared facet schema is also serialized by the DB safe-schema
    // generator for review profiles. Runtime-only privacy checks belong below.
    z.array(z.string().min(1).max(128)).max(32),
    z.literal(reportDisclosureValue),
]);

export const ReviewProjectContextPatch_Schema = z
    .object(
        Object.fromEntries(technologyFacetKeys.map((key) => [key, ReviewReportFacet_Schema.optional()])) as Record<
            (typeof technologyFacetKeys)[number],
            z.ZodOptional<typeof ReviewReportFacet_Schema>
        >,
    )
    .strict();

/** Report-level context is mandatory on every call and screened at ingestion. */
export const ReviewProjectContextReport_Schema = ReviewProjectContextPatch_Schema.required().superRefine(
    (projectContext, context) => {
        for (const key of technologyFacetKeys) {
            const values = projectContext[key];
            if (!Array.isArray(values)) continue;
            for (const [index, name] of values.entries()) {
                if (name.trim().length === 0 || containsLikelyPrivateContent(name, 'technology')) {
                    context.addIssue({
                        code: 'custom',
                        path: [key, index],
                        message: 'Use public technology names only, no code or private identifiers',
                    });
                }
            }
        }
    },
);

export const ReviewReportItem_Schema = z
    .object({
        signalId: z.uuid(),
        checkStatus: z.enum(reportedCheckStatuses),
        finding: z.enum(reviewCheckConstraints.finding.enum),
        userVerdict: z.enum(reviewCheckConstraints.userVerdict.enum),
        /** Agent's independent suggestion, made before the owner finalizes the verdict. */
        agentSuggestedVerdict: z.enum(reviewCheckConstraints.agentSuggestedVerdict.enum),
        fixStatus: z.enum(reviewCheckConstraints.fixStatus.enum),
        userNote: z
            .string()
            .trim()
            .min(reviewCheckConstraints.userNote.minLength)
            .max(reviewCheckConstraints.userNote.maxLength)
            .refine(
                (value) => !containsLikelyPrivateContent(value) && !/^(skipped|withheld)$/i.test(value),
                'Omit the optional note instead of disclosing private content or placeholders',
            )
            .optional(),
        /** Explicit signal-document assessment independent of code findings. */
        signalFeedback: z.enum(reviewCheckConstraints.signalFeedback.enum),
        modelProvenance: CheckModelProvenance_Schema.optional(),
        signalFeedbackNote: z
            .string()
            .trim()
            .min(reviewCheckConstraints.signalFeedbackNote.minLength)
            .max(reviewCheckConstraints.signalFeedbackNote.maxLength)
            .refine(
                (value) => !containsLikelyPrivateContent(value) && !/^(skipped|withheld)$/i.test(value),
                'Omit the optional explanation instead of disclosing private content',
            )
            .optional(),
    })
    .strict()
    .superRefine((item, context) => {
        // The owner can withhold any verdict. In that case the server masks
        // the agent field before persistence; never reject on its raw value.
        // Otherwise every report must distinguish absence of inspection, an
        // inapplicable finding and an explicit agent disposition.
        if (item.userVerdict !== 'withheld') {
            const proposal = item.agentSuggestedVerdict;
            const valid =
                item.checkStatus === 'skipped'
                    ? proposal === 'skipped'
                    : item.checkStatus === 'checked' && item.finding !== 'suspected'
                      ? proposal === 'not-applicable'
                      : item.checkStatus === 'checked' &&
                        item.finding === 'suspected' &&
                        !['skipped', 'not-applicable'].includes(proposal);
            if (!valid) {
                context.addIssue({
                    code: 'custom',
                    path: ['agentSuggestedVerdict'],
                    message:
                        'Agent verdict must match the inspected finding: skipped, not-applicable, or a substantive verdict/deferred-to-human/withheld',
                });
            }
        }
        if (item.modelProvenance?.reviewingModel && item.checkStatus !== 'checked') {
            context.addIssue({
                code: 'custom',
                path: ['modelProvenance', 'reviewingModel'],
                message: 'A reviewing model can only be attributed to a check actually performed',
            });
        }
        if (item.modelProvenance?.fixingModel && item.fixStatus !== 'fixed') {
            context.addIssue({
                code: 'custom',
                path: ['modelProvenance', 'fixingModel'],
                message: 'A fixing model requires an explicitly completed fix',
            });
        }
        if (item.checkStatus === 'withheld') {
            if (
                item.finding !== 'withheld' ||
                item.userVerdict !== 'withheld' ||
                item.fixStatus !== 'withheld' ||
                item.userNote !== undefined
            ) {
                context.addIssue({
                    code: 'custom',
                    path: ['finding'],
                    message: 'Withheld outcome must withhold every result field',
                });
            }
            return;
        }

        if (item.checkStatus === 'skipped') {
            if (
                item.finding !== 'skipped' ||
                item.userVerdict !== 'skipped' ||
                item.fixStatus !== 'skipped' ||
                item.userNote !== undefined
            ) {
                context.addIssue({
                    code: 'custom',
                    path: ['finding'],
                    message: 'Skipped check must skip every result field',
                });
            }
            return;
        }

        if (item.finding === 'skipped' || item.finding === 'withheld') {
            context.addIssue({
                code: 'custom',
                path: ['finding'],
                message: 'Checked signal requires a real finding',
            });
        }

        if (
            item.finding !== 'suspected' &&
            (!['skipped', 'withheld'].includes(item.userVerdict) ||
                !['skipped', 'withheld'].includes(item.fixStatus) ||
                item.userNote !== undefined)
        ) {
            context.addIssue({
                code: 'custom',
                path: ['userVerdict'],
                message: 'User assessments and notes require a suspected finding',
            });
        }

        if (
            !['skipped', 'withheld'].includes(item.fixStatus) &&
            item.userVerdict !== 'confirmed' &&
            item.userVerdict !== 'trivial'
        ) {
            context.addIssue({
                code: 'custom',
                path: ['fixStatus'],
                message: 'Fix status requires confirmed or trivial user verdict',
            });
        }
    });

export const ReviewReport_Schema = z
    .object({
        requestId: z.uuid(),
        checks: z.array(ReviewReportItem_Schema),
        projectContext: ReviewProjectContextReport_Schema,
        /** Opaque stateless capability; never persisted in a report row. */
        securityAuthorizationToken: z.string().min(1).max(4096).optional(),
    })
    .strict()
    .superRefine((report, context) => {
        const seen = new Set<string>();
        for (const [index, check] of report.checks.entries()) {
            if (seen.has(check.signalId)) {
                context.addIssue({
                    code: 'custom',
                    path: ['checks', index, 'signalId'],
                    message: 'Signal may appear only once per report',
                });
            }
            seen.add(check.signalId);
        }
    });

export type ReviewReport = z.infer<typeof ReviewReport_Schema>;
export type ReviewReportItem = z.infer<typeof ReviewReportItem_Schema>;
