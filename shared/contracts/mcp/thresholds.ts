import { z } from 'zod';
import {
    reportPlaceholderValues,
    reportedCheckStatuses,
    reviewCheckConstraints,
    signalStatisticParameters,
} from '@iron-bro/db/safe';

export const ThresholdComparison_Schema = z.enum(['lt', 'lte', 'eq', 'neq', 'gte', 'gt']);
export const SignalStatisticParameter_Schema = z.enum(signalStatisticParameters);
export const ThresholdScoreMetric_Schema = z.enum(['weight', 'rating', 'performanceScore', 'concordance']);
export const StatisticThresholdRule_Schema = z
    .object({
        kind: z.literal('statistic').describe('Use actual signal_statistics parameter/value buckets.'),
        parameter: SignalStatisticParameter_Schema.describe(
            'Exact statistic dimension; signalFeedback stays camelCase.',
        ),
        value: z
            .string()
            .min(1)
            .max(40)
            .describe('Existing bucket value for the given parameter, e.g. delivery/served.'),
        unit: z.enum(['count', 'percent']).describe('Count or meaningful within-parameter percent.'),
        operator: ThresholdComparison_Schema.describe('Numeric comparison: lt, lte, eq, neq, gte, gt.'),
        threshold: z
            .number()
            .int()
            .min(0)
            .max(Number.MAX_SAFE_INTEGER)
            .describe('Integer bound: count >= 0; percent 0..100.'),
    })
    .strict();
export const ScoreThresholdRule_Schema = z
    .object({
        kind: z.literal('score').describe('Compare a persisted signal score, not an aggregate bucket.'),
        metric: ThresholdScoreMetric_Schema.describe(
            'Persisted weight, rating, performanceScore or concordance (Consensus, 0..100%).',
        ),
        operator: ThresholdComparison_Schema.describe('Numeric comparison: lt, lte, eq, neq, gte, gt.'),
        threshold: z
            .number()
            .finite()
            .describe('Finite decimal; Concordance thresholds must be between 0 and 100 inclusive.'),
    })
    .strict()
    .superRefine((rule, ctx) => {
        if (rule.metric === 'concordance' && (rule.threshold < 0 || rule.threshold > 100)) {
            ctx.addIssue({
                code: 'custom',
                path: ['threshold'],
                message: 'Consensus (concordance) percentage must be between 0 and 100',
            });
        }
    });
export const ThresholdRule_Schema = z
    .discriminatedUnion('kind', [StatisticThresholdRule_Schema, ScoreThresholdRule_Schema])
    .describe('One signal threshold rule; all saved rules combine using AND.');
export const GetThresholds_Input_Schema = z
    .object({})
    .strict()
    .describe('Read only my account-level signal thresholds. No caller-provided account ID.');
export const ThresholdPolicy_Schema = z
    .object({
        revision: z.number().int().nonnegative().describe('Monotonic revision, initially 0 before the first save.'),
        rules: z.array(ThresholdRule_Schema).max(64).describe('Exact persisted AND rules; [] clears all restrictions.'),
    })
    .strict();
/** Attached only to authorized High Ground selections. Optional on wire for legacy receipts. */
export const AppliedThresholds_Schema = ThresholdPolicy_Schema.safeExtend({
    applied: z.boolean().describe('True when nonempty saved AND rules restricted the eligible signal universe.'),
}).strict();

export const GetThresholds_Output_Schema = ThresholdPolicy_Schema.describe(
    'Owner-visible saved rules during contribution restriction; no per-signal statistics or private reports.',
);
export const SetThresholds_Input_Schema = z
    .object({
        expectedRevision: z
            .number()
            .int()
            .nonnegative()
            .max(2147483646)
            .describe('Revision from get_thresholds. Use 0 on first save; a stale revision fails with HTTP 409.'),
        rules: z
            .array(ThresholdRule_Schema)
            .max(64)
            .describe('Complete replacement AND policy; [] clears settings while incrementing revision.'),
    })
    .strict()
    .describe('Change my High Ground signal thresholds only after human approval; blocked during Ainakin restriction.');
export const SetThresholds_Output_Schema = ThresholdPolicy_Schema.describe(
    'Confirmed saved policy and revision; not an assertion of delivery-filter enforcement.',
);

const buckets = {
    delivery: ['served'],
    checkStatus: reportedCheckStatuses,
    finding: reviewCheckConstraints.finding.enum,
    userVerdict: reviewCheckConstraints.userVerdict.enum,
    agentProposition: reviewCheckConstraints.agentProposition.enum,
    verdictAgreement: ['agree', 'disagree'],
    fixStatus: reviewCheckConstraints.fixStatus.enum,
    userNote: ['provided', ...reportPlaceholderValues],
    signalFeedback: reviewCheckConstraints.signalFeedback.enum,
} as const satisfies Record<(typeof signalStatisticParameters)[number], readonly string[]>;

/** Runtime cross-field validation; the published MCP schema remains JSON-Schema compatible. */
export const SetThresholds_Validation_Schema = SetThresholds_Input_Schema.superRefine((policy, ctx) => {
    const seen = new Set<string>();
    policy.rules.forEach((rule, index) => {
        if (rule.kind === 'statistic') {
            if (!(buckets[rule.parameter] as readonly string[]).includes(rule.value)) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['rules', index, 'value'],
                    message: 'Invalid parameter/value bucket pair',
                });
            }
            if (
                rule.unit === 'percent' &&
                (rule.parameter === 'delivery' ||
                    rule.value === 'withheld' ||
                    (rule.parameter === 'signalFeedback' && rule.value === 'not-evaluated'))
            ) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['rules', index, 'unit'],
                    message: 'Only count is defined for this bucket',
                });
            }
            if (rule.unit === 'percent' && rule.threshold > 100) {
                ctx.addIssue({
                    code: 'custom',
                    path: ['rules', index, 'threshold'],
                    message: 'Percent must be 0..100',
                });
            }
        }
        const signature =
            rule.kind === 'statistic'
                ? JSON.stringify([rule.kind, rule.parameter, rule.value, rule.unit, rule.operator, rule.threshold])
                : JSON.stringify([rule.kind, rule.metric, rule.operator, rule.threshold]);
        if (seen.has(signature))
            ctx.addIssue({ code: 'custom', path: ['rules', index], message: 'Duplicate identical rule' });
        seen.add(signature);
    });
});
export type ThresholdRule = z.output<typeof ThresholdRule_Schema>;
export type AppliedThresholds = z.output<typeof AppliedThresholds_Schema>;
export type GetThresholds_Input = z.input<typeof GetThresholds_Input_Schema>;
export type GetThresholds_Output = z.output<typeof GetThresholds_Output_Schema>;
export type SetThresholds_Input = z.input<typeof SetThresholds_Input_Schema>;
export type SetThresholds_Output = z.output<typeof SetThresholds_Output_Schema>;
