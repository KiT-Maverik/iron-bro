import { z } from 'zod';

/**
 * MCP report wire contract, distinct from a database row.
 * Every field is present; "skipped" on non-applicable human fields maps to DB null.
 */
export const ReviewBatchReportItem_Schema = z.object({
    signalId: z.string().min(1),
    checkStatus: z.enum(['checked', 'skipped']),
    finding: z.enum(['not-found', 'suspected', 'not-applicable', 'skipped']),
    userVerdict: z.enum(['confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam', 'skipped']),
    fixStatus: z.enum(['deferred', 'wont-fix', 'fixed', 'skipped']),
    userNote: z.string().min(1),
}).strict().superRefine((item, context) => {
    if ((item.checkStatus === 'checked') === (item.finding === 'skipped')) {
        context.addIssue({
            code: 'custom',
            path: ['finding'],
            message: 'checked requires a finding; skipped requires finding = skipped',
        });
    }

    if (item.finding !== 'suspected' &&
        (item.userVerdict !== 'skipped' || item.fixStatus !== 'skipped' || item.userNote !== 'skipped')) {
        context.addIssue({
            code: 'custom',
            path: ['userVerdict'],
            message: 'User assessment and fix fields require a suspected finding',
        });
    }

    if (item.fixStatus !== 'skipped' &&
        item.userVerdict !== 'confirmed' && item.userVerdict !== 'trivial') {
        context.addIssue({
            code: 'custom',
            path: ['fixStatus'],
            message: 'Fix status requires confirmed or trivial user verdict',
        });
    }
});

export const ReviewBatchReport_Schema = z.object({
    reviewId: z.uuid(),
    batchNumber: z.number().int().positive(),
    checks: z.array(ReviewBatchReportItem_Schema).min(1),
}).strict().superRefine((batch, context) => {
    const seen = new Set<string>();
    for (const [index, check] of batch.checks.entries()) {
        if (seen.has(check.signalId)) {
            context.addIssue({
                code: 'custom',
                path: ['checks', index, 'signalId'],
                message: 'Signal may appear only once per batch',
            });
        }
        seen.add(check.signalId);
    }
});

export type ReviewBatchReport = z.infer<typeof ReviewBatchReport_Schema>;
export type ReviewBatchReportItem = z.infer<typeof ReviewBatchReportItem_Schema>;
