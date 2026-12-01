import { z } from 'zod';

/**
 * An MCP report may update a subset of signal checks and project-context facets.
 * Every submitted check object has all required fields, including explicit
 * 'withheld' where the user does not disclose outcomes.
 */
export const ReviewReportFacet_Schema = z.union([
    z.array(z.string().min(1)),
    z.literal('withheld'),
]);

export const ReviewProjectContextPatch_Schema = z.object({
    languages: ReviewReportFacet_Schema,
    frameworks: ReviewReportFacet_Schema,
    runtimes: ReviewReportFacet_Schema,
    ecosystems: ReviewReportFacet_Schema,
    tools: ReviewReportFacet_Schema,
    agentEnvironments: ReviewReportFacet_Schema,
}).partial().strict();

export const ReviewReportItem_Schema = z.object({
    signalId: z.string().min(1),
    checkStatus: z.enum(['checked', 'skipped', 'withheld']),
    finding: z.enum(['not-found', 'suspected', 'not-applicable', 'skipped', 'withheld']),
    userVerdict: z.enum(['confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam', 'skipped', 'withheld']),
    fixStatus: z.enum(['deferred', 'wont-fix', 'fixed', 'skipped', 'withheld']),
    userNote: z.string().min(1),
}).strict().superRefine((item, context) => {
    if (item.checkStatus === 'withheld') {
        if (item.finding !== 'withheld' || item.userVerdict !== 'withheld' ||
            item.fixStatus !== 'withheld' || item.userNote !== 'withheld') {
            context.addIssue({
                code: 'custom',
                path: ['finding'],
                message: 'Withheld outcome must withhold every result field',
            });
        }
        return;
    }

    if (item.checkStatus === 'skipped') {
        if (item.finding !== 'skipped' || item.userVerdict !== 'skipped' ||
            item.fixStatus !== 'skipped' || item.userNote !== 'skipped') {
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

    if (item.finding !== 'suspected' &&
        (!['skipped', 'withheld'].includes(item.userVerdict) ||
         !['skipped', 'withheld'].includes(item.fixStatus) ||
         !['skipped', 'withheld'].includes(item.userNote))) {
        context.addIssue({
            code: 'custom',
            path: ['userVerdict'],
            message: 'User assessments and notes require a suspected finding',
        });
    }

    if (!['skipped', 'withheld'].includes(item.fixStatus) &&
        item.userVerdict !== 'confirmed' && item.userVerdict !== 'trivial') {
        context.addIssue({
            code: 'custom',
            path: ['fixStatus'],
            message: 'Fix status requires confirmed or trivial user verdict',
        });
    }
});

export const ReviewReport_Schema = z.object({
    requestId: z.uuid(),
    checks: z.array(ReviewReportItem_Schema),
    projectContext: ReviewProjectContextPatch_Schema,
}).strict().superRefine((report, context) => {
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

    if (report.checks.length === 0 && Object.keys(report.projectContext).length === 0) {
        context.addIssue({
            code: 'custom',
            path: ['checks'],
            message: 'Report must contain at least one result or project-context field',
        });
    }
});

export type ReviewReport = z.infer<typeof ReviewReport_Schema>;
export type ReviewReportItem = z.infer<typeof ReviewReportItem_Schema>;
