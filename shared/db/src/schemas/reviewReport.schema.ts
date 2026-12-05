import { z } from 'zod';

import { reportDisclosureValue, reviewSessionConstraints } from '../constants/reviewSession.constraints.js';
import { reviewCheckConstraints, reportedCheckStatuses } from '../constants/reviewCheck.constraints.js';
import { technologyFacetKeys } from '../constants/signal.constraints.js';

/**
 * MCP reports may submit subsets of the issued signal checks. Every call must
 * disclose company and ALL six technology facets (or explicitly 'withheld');
 * every submitted check must disclose its own outcome and signal feedback.
 */
/** Bound free-text facets to prevent oversized report and signal-filter payloads. */
export const ReviewReportFacet_Schema = z.union([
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

/** Required report-level context; keep the patch schema for issuance/filtering. */
export const ReviewProjectContextReport_Schema = ReviewProjectContextPatch_Schema.required();

export const ReviewReportItem_Schema = z
    .object({
        signalId: z.uuid(),
        checkStatus: z.enum(reportedCheckStatuses),
        finding: z.enum(reviewCheckConstraints.finding.enum),
        userVerdict: z.enum(reviewCheckConstraints.userVerdict.enum),
        fixStatus: z.enum(reviewCheckConstraints.fixStatus.enum),
        userNote: z
            .string()
            .trim()
            .min(reviewCheckConstraints.userNote.minLength)
            .max(reviewCheckConstraints.userNote.maxLength),
        /** Explicit signal-document assessment independent of code findings. */
        signalFeedback: z.enum(reviewCheckConstraints.signalFeedback.enum),
        signalFeedbackNote: z
            .string()
            .trim()
            .min(reviewCheckConstraints.signalFeedbackNote.minLength)
            .max(reviewCheckConstraints.signalFeedbackNote.maxLength)
            .optional(),
    })
    .strict()
    .superRefine((item, context) => {
        if (item.checkStatus === 'withheld') {
            if (
                item.finding !== 'withheld' ||
                item.userVerdict !== 'withheld' ||
                item.fixStatus !== 'withheld' ||
                item.userNote !== 'withheld'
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
                item.userNote !== 'skipped'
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
                !['skipped', 'withheld'].includes(item.userNote))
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
        /** Required on every call; 'withheld' is an explicit privacy choice. */
        company: z
            .string()
            .trim()
            .min(reviewSessionConstraints.company.minLength)
            .max(reviewSessionConstraints.company.maxLength)
            .regex(/^[^\x00-\x1F\x7F-\x9F\u202A-\u202E\u2066-\u2069]+$/),
        checks: z.array(ReviewReportItem_Schema),
        projectContext: ReviewProjectContextReport_Schema,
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
