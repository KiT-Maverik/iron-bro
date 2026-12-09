import { z } from 'zod';
/** Durable offline format: intentionally independent of the current MCP request/response wire. */
export const REVIEW_EXPORT_FORMAT = 'ironbro.review';
export const REVIEW_EXPORT_VERSION = 1;
export const REVIEW_EXPORT_MAX_BYTES = 8 * 1024 * 1024;
export const REVIEW_EXPORT_MAX_CHECKS = 20000;
export const REVIEW_RESULTS_MAX_PAGE_SIZE = 200;

export const ReviewResultCheck_Schema = z
    .object({
        signalId: z.uuid(),
        /** A null issued revision is historical unknown, not revision 1 or current catalog content. */
        signalRevisionId: z.uuid().nullable(),
        signalRevisionNumber: z.number().int().positive().nullable(),
        deliveryOrdinal: z.number().int().nonnegative(),
        checkStatus: z.enum(['served', 'checked', 'skipped', 'withheld']),
        finding: z.enum(['not-found', 'suspected', 'not-applicable', 'skipped', 'withheld']).nullable(),
        userVerdict: z
            .enum([
                'fix-now',
                'put-in-backlog',
                'too-expensive-to-fix',
                'false-positive',
                'irrelevant',
                'trivial',
                'spam',
                'not-worth-fixing',
                'skipped',
                'withheld',
            ])
            .nullable(),
        agentSuggestedVerdict: z.enum(['fix-now', 'put-in-backlog', 'too-expensive-to-fix']).nullable(),
        fixStatus: z.enum(['deferred', 'wont-fix', 'fixed', 'skipped', 'withheld']).nullable(),
        humanValidation: z.enum(['validated', 'not-validated', 'withheld']).nullable(),
        signalFeedback: z
            .enum([
                'ok',
                'incorrect',
                'incorrect-classification',
                'incomplete',
                'unclear',
                'duplicate',
                'ai-slop',
                'not-evaluated',
                'withheld',
            ])
            .nullable(),
        servedAt: z.iso.datetime(),
        checkedAt: z.iso.datetime().nullable(),
        reportedAt: z.iso.datetime().nullable(),
        /** Explicit UTC day for the check's reported outcome; null until reported. */
        analyticsDate: z.iso.date().nullable(),
    })
    .strict()
    .superRefine((row, ctx) => {
        if ((row.signalRevisionId === null) !== (row.signalRevisionNumber === null))
            ctx.addIssue({ code: 'custom', path: ['signalRevisionId'], message: 'Revision identity is incomplete' });
        if (row.checkStatus === 'served') {
            if (
                row.finding !== null ||
                row.userVerdict !== null ||
                row.fixStatus !== null ||
                row.signalFeedback !== null ||
                row.reportedAt !== null ||
                row.checkedAt !== null ||
                row.analyticsDate !== null ||
                row.agentSuggestedVerdict !== null
            )
                ctx.addIssue({ code: 'custom', message: 'Pending result must not claim an outcome' });
        } else {
            if (row.reportedAt === null || row.analyticsDate !== row.reportedAt.slice(0, 10))
                ctx.addIssue({ code: 'custom', path: ['analyticsDate'], message: 'UTC reporting date mismatch' });
            if (
                row.checkStatus === 'checked' &&
                (row.checkedAt === null ||
                    !['not-found', 'suspected', 'not-applicable'].includes(row.finding ?? '') ||
                    row.userVerdict === null ||
                    row.fixStatus === null)
            )
                ctx.addIssue({ code: 'custom', message: 'Checked result is incomplete' });
            if (
                row.checkStatus === 'checked' &&
                row.finding !== 'suspected' &&
                (!['skipped', 'withheld'].includes(row.userVerdict ?? '') ||
                    !['skipped', 'withheld'].includes(row.fixStatus ?? ''))
            )
                ctx.addIssue({ code: 'custom', message: 'Non-suspected check must not claim acceptance' });
            if (
                (row.checkStatus === 'skipped' || row.checkStatus === 'withheld') &&
                (row.checkedAt !== null ||
                    row.finding !== row.checkStatus ||
                    row.userVerdict !== row.checkStatus ||
                    row.fixStatus !== row.checkStatus)
            )
                ctx.addIssue({ code: 'custom', message: 'Disclosure outcome mismatch' });
        }
        if (
            row.agentSuggestedVerdict &&
            (row.checkStatus !== 'checked' || row.finding !== 'suspected' || row.userVerdict === 'withheld')
        )
            ctx.addIssue({ code: 'custom', message: 'Agent proposal must be an eligible suspected finding' });
    });

/**
 * Immutable on-disk v1 summary contract (December 2026).
 * DO NOT import, extend or infer this shape from the current MCP/DB schema.
 * Future server schema/policy changes require a new export version and adapter.
 */
export const ReviewExport_V1_Review_Schema = z
    .object({
        reviewSessionId: z.uuid(),
        status: z.enum(['completed', 'cancelled']),
        visibility: z.enum(['private', 'unlisted']),
        createdAt: z.iso.datetime(),
        completedAt: z.iso.datetime().nullable(),
        issuedDeliveries: z.number().int().nonnegative(),
        issuedChecks: z.number().int().nonnegative(),
        uniqueSignals: z.number().int().nonnegative(),
        checked: z.number().int().nonnegative(),
        skipped: z.number().int().nonnegative(),
        withheld: z.number().int().nonnegative(),
        pending: z.number().int().nonnegative(),
        notFound: z.number().int().nonnegative(),
        suspected: z.number().int().nonnegative(),
        notApplicable: z.number().int().nonnegative(),
        acceptedFindings: z.number().int().nonnegative(),
        coverage: z.number().min(0).max(1).nullable(),
        disclosureCompletion: z.number().min(0).max(1).nullable(),
        score: z.number().min(0).max(100).nullable(),
        scoreVersion: z.literal('observed-v1'),
        scoreNumerator: z.number().int().nonnegative(),
        scoreDenominator: z.number().int().nonnegative(),
    })
    .strict();

export const ReviewExport_V1_Schema = z
    .object({
        format: z.literal(REVIEW_EXPORT_FORMAT),
        version: z.literal(REVIEW_EXPORT_VERSION),
        generatedAt: z.iso.datetime(),
        scorePolicyVersion: z.literal('observed-v1'),
        review: ReviewExport_V1_Review_Schema,
        checks: z.array(ReviewResultCheck_Schema).max(REVIEW_EXPORT_MAX_CHECKS),
    })
    .strict();
export type ReviewExportV1 = z.output<typeof ReviewExport_V1_Schema>;

/** The current results/export contract deliberately holds UTC days, not timestamps. */
const oldCheckShape = ReviewResultCheck_Schema.shape;
export const ReviewResultCheck_V2_Schema = z
    .object({
        signalId: oldCheckShape.signalId,
        signalRevisionId: oldCheckShape.signalRevisionId,
        signalRevisionNumber: oldCheckShape.signalRevisionNumber,
        deliveryOrdinal: oldCheckShape.deliveryOrdinal,
        checkStatus: oldCheckShape.checkStatus,
        finding: oldCheckShape.finding,
        userVerdict: oldCheckShape.userVerdict,
        agentSuggestedVerdict: oldCheckShape.agentSuggestedVerdict,
        fixStatus: oldCheckShape.fixStatus,
        humanValidation: oldCheckShape.humanValidation,
        signalFeedback: oldCheckShape.signalFeedback,
        servedOn: z.iso.date(),
        checkedOn: z.iso.date().nullable(),
        reportedOn: z.iso.date().nullable(),
    })
    .strict()
    .superRefine((row, ctx) => {
        if ((row.signalRevisionId === null) !== (row.signalRevisionNumber === null))
            ctx.addIssue({ code: 'custom', path: ['signalRevisionId'], message: 'Revision identity is incomplete' });
        if (row.checkedOn !== null && row.checkedOn < row.servedOn)
            ctx.addIssue({ code: 'custom', path: ['checkedOn'], message: 'Check day precedes issuance day' });
        if (row.reportedOn !== null && row.reportedOn < row.servedOn)
            ctx.addIssue({ code: 'custom', path: ['reportedOn'], message: 'Report day precedes issuance day' });
        if (row.checkStatus === 'served') {
            if (
                row.finding !== null ||
                row.userVerdict !== null ||
                row.fixStatus !== null ||
                row.signalFeedback !== null ||
                row.checkedOn !== null ||
                row.reportedOn !== null ||
                row.agentSuggestedVerdict !== null ||
                row.humanValidation !== null
            )
                ctx.addIssue({ code: 'custom', message: 'Pending result must not claim an outcome' });
        } else {
            if (row.reportedOn === null)
                ctx.addIssue({ code: 'custom', path: ['reportedOn'], message: 'Reported check requires UTC day' });
            if (
                row.checkStatus === 'checked' &&
                (row.checkedOn === null ||
                    !['not-found', 'suspected', 'not-applicable'].includes(row.finding ?? '') ||
                    row.userVerdict === null ||
                    row.fixStatus === null)
            )
                ctx.addIssue({ code: 'custom', message: 'Checked result is incomplete' });
            if (
                row.checkStatus === 'checked' &&
                row.finding !== 'suspected' &&
                (!['skipped', 'withheld'].includes(row.userVerdict ?? '') ||
                    !['skipped', 'withheld'].includes(row.fixStatus ?? ''))
            )
                ctx.addIssue({ code: 'custom', message: 'Non-suspected check must not claim acceptance' });
            if (
                (row.checkStatus === 'skipped' || row.checkStatus === 'withheld') &&
                (row.checkedOn !== null ||
                    row.finding !== row.checkStatus ||
                    row.userVerdict !== row.checkStatus ||
                    row.fixStatus !== row.checkStatus)
            )
                ctx.addIssue({ code: 'custom', message: 'Disclosure outcome mismatch' });
        }
        if (
            row.agentSuggestedVerdict !== null &&
            (row.checkStatus !== 'checked' || row.finding !== 'suspected' || row.userVerdict === 'withheld')
        )
            ctx.addIssue({ code: 'custom', message: 'Agent proposal must be an eligible suspected finding' });
    });
export type ReviewResultCheckV1 = z.output<typeof ReviewResultCheck_Schema>;
export type ReviewResultCheck = z.output<typeof ReviewResultCheck_V2_Schema>;
export const REVIEW_EXPORT_CURRENT_VERSION = 2;
export const ReviewExport_V2_Schema = z
    .object({
        format: z.literal(REVIEW_EXPORT_FORMAT),
        version: z.literal(2),
        generatedAt: z.iso.datetime(),
        scorePolicyVersion: z.literal('observed-v1'),
        review: ReviewExport_V1_Review_Schema,
        checks: z.array(ReviewResultCheck_V2_Schema).max(REVIEW_EXPORT_MAX_CHECKS),
    })
    .strict();
export type ReviewExportV2 = z.output<typeof ReviewExport_V2_Schema>;
export type PortableReviewExport = ReviewExportV1 | ReviewExportV2;

const positive = new Set(['confirmed', 'fix-now', 'put-in-backlog', 'too-expensive-to-fix']);

/** One policy for backend export validation and browser offline recomputation. */
export function calculatePortableReviewMetrics(checks: readonly (ReviewResultCheck | ReviewResultCheckV1)[]) {
    const count = (status: ReviewResultCheck['checkStatus']) =>
        checks.filter((check) => check.checkStatus === status).length;
    const findingCount = (finding: string) =>
        checks.filter((check) => check.checkStatus === 'checked' && check.finding === finding).length;
    const issuedChecks = checks.length;
    const checked = count('checked');
    const skipped = count('skipped');
    const withheld = count('withheld');
    const pending = count('served');
    const notFound = findingCount('not-found');
    const suspected = findingCount('suspected');
    const scoreDenominator = notFound + suspected;
    return {
        issuedDeliveries: new Set(checks.map((check) => check.deliveryOrdinal)).size,
        issuedChecks,
        uniqueSignals: new Set(checks.map((check) => check.signalId)).size,
        checked,
        skipped,
        withheld,
        pending,
        notFound,
        suspected,
        notApplicable: findingCount('not-applicable'),
        acceptedFindings: checks.filter(
            (check) => check.checkStatus === 'checked' && check.userVerdict !== null && positive.has(check.userVerdict),
        ).length,
        coverage: issuedChecks ? checked / issuedChecks : null,
        disclosureCompletion: issuedChecks ? (checked + skipped + withheld) / issuedChecks : null,
        score: scoreDenominator ? Math.round((notFound * 10000) / scoreDenominator) / 100 : null,
        scoreVersion: 'observed-v1' as const,
        scoreNumerator: notFound,
        scoreDenominator,
    };
}

/** Reject forged totals rather than displaying an export-provided percentage as authoritative. */
export function validatePortableReview(input: unknown): ReviewExportV1 {
    return assertPortableReviewMetrics(ReviewExport_V1_Schema.parse(input));
}

export function validatePortableReviewV2(input: unknown): ReviewExportV2 {
    return assertPortableReviewMetrics(ReviewExport_V2_Schema.parse(input));
}

function assertPortableReviewMetrics<T extends PortableReviewExport>(result: T): T {
    if (result.scorePolicyVersion !== result.review.scoreVersion) throw new Error('Unsupported score policy');
    if ((result.review.status === 'completed') !== (result.review.completedAt !== null))
        throw new Error('Closed review lifecycle is inconsistent');
    const expected = calculatePortableReviewMetrics(result.checks);
    if (result.review.status === 'completed' && expected.pending > 0)
        throw new Error('Completed review cannot contain pending checks');
    for (const key of Object.keys(expected) as (keyof typeof expected)[]) {
        if (result.review[key] !== expected[key]) throw new Error('Review totals do not match individual checks');
    }
    const ordinals = new Set(result.checks.map((check) => check.deliveryOrdinal));
    for (let ordinal = 0; ordinal < ordinals.size; ordinal++) {
        if (!ordinals.has(ordinal)) throw new Error('Delivery sequence is incomplete');
    }
    return result;
}

/** Version dispatch is intentionally explicit; future versions get adapters, never silent reinterpretation. */
export function readPortableReview(input: unknown): PortableReviewExport {
    if (typeof input !== 'object' || input === null || !('format' in input) || input.format !== REVIEW_EXPORT_FORMAT)
        throw new Error('Not an Iron Bro review file');
    if ('version' in input && input.version === REVIEW_EXPORT_VERSION) return validatePortableReview(input);
    if ('version' in input && input.version === REVIEW_EXPORT_CURRENT_VERSION) return validatePortableReviewV2(input);
    throw new Error('Unsupported review file version. Use a viewer that supports this version.');
}
