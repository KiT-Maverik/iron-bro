import { inArray, sql } from 'drizzle-orm';
import {
    check,
    doublePrecision,
    index,
    integer,
    pgTable,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from 'drizzle-orm/pg-core';
import {
    reportPlaceholderValues,
    reportedCheckStatuses,
    reviewCheckConstraints,
    signalStatisticParameters,
} from '../constants/reviewCheck.constraints.js';
import { Users_Table } from './user.table';

/** Durable owner policy; an empty rule set retains its monotonic revision. */
export const ThresholdPolicies_Table = pgTable(
    'threshold_policies',
    {
        userId: uuid('user_id')
            .primaryKey()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        revision: integer('revision').notNull().default(0),
        updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [check('threshold_policies_revision_valid', sql`${table.revision} >= 0`)],
);

/** Normalized, ordered AND rules. Score dimensions are not statistic buckets. */
export const ThresholdRules_Table = pgTable(
    'threshold_rules',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        policyUserId: uuid('policy_user_id')
            .notNull()
            .references(() => ThresholdPolicies_Table.userId, { onDelete: 'cascade' }),
        position: integer('position').notNull(),
        kind: text('kind', { enum: ['statistic', 'score'] }).notNull(),
        parameter: text('parameter', { enum: signalStatisticParameters }),
        value: text('value'),
        unit: text('unit', { enum: ['count', 'percent'] }),
        metric: text('metric', { enum: ['weight', 'rating', 'performanceScore', 'concordance'] }),
        operator: text('operator', { enum: ['lt', 'lte', 'eq', 'neq', 'gte', 'gt'] }).notNull(),
        threshold: doublePrecision('threshold').notNull(),
    },
    (table) => [
        uniqueIndex('threshold_rules_policy_position_uq').on(table.policyUserId, table.position),
        uniqueIndex('threshold_rules_statistic_unique')
            .on(table.policyUserId, table.parameter, table.value, table.unit, table.operator, table.threshold)
            .where(sql`${table.kind} = 'statistic'`),
        uniqueIndex('threshold_rules_score_unique')
            .on(table.policyUserId, table.metric, table.operator, table.threshold)
            .where(sql`${table.kind} = 'score'`),
        index('threshold_rules_policy_idx').on(table.policyUserId),
        check('threshold_rules_position_valid', sql`${table.position} >= 0 AND ${table.position} < 64`),
        check(
            'threshold_rules_operator_valid',
            inArray(table.operator, ['lt', 'lte', 'eq', 'neq', 'gte', 'gt']).inlineParams(),
        ),
        check(
            'threshold_rules_dimensions_valid',
            sql`
                (${table.kind} = 'score'
                    AND ${table.metric} IS NOT NULL
                    AND ${table.metric} IS NOT NULL
                    AND ${table.metric} IN ('weight', 'rating', 'performanceScore', 'concordance')
                    AND ${table.parameter} IS NULL
                    AND ${table.value} IS NULL
                    AND ${table.unit} IS NULL
                ) OR (
                    ${table.kind} = 'statistic'
                    AND ${table.metric} IS NULL
                    AND ${table.parameter} IS NOT NULL
                    AND ${table.value} IS NOT NULL
                    AND ${table.unit} IN ('count', 'percent')
                    AND (
                        (${table.parameter} = 'delivery' AND ${table.value} = 'served')
                        OR (${table.parameter} = 'checkStatus'
                            AND ${inArray(table.value, [...reportedCheckStatuses]).inlineParams()})
                        OR (${table.parameter} = 'finding'
                            AND ${inArray(table.value, [...reviewCheckConstraints.finding.enum]).inlineParams()})
                        OR (${table.parameter} = 'userVerdict'
                            AND ${inArray(table.value, [...reviewCheckConstraints.userVerdict.enum]).inlineParams()})
                        OR (${table.parameter} = 'agentProposition'
                            AND ${inArray(table.value, [...reviewCheckConstraints.agentProposition.enum]).inlineParams()})
                        OR (${table.parameter} = 'verdictAgreement' AND ${table.value} IN ('agree', 'disagree'))
                        OR (${table.parameter} = 'fixStatus'
                            AND ${inArray(table.value, [...reviewCheckConstraints.fixStatus.enum]).inlineParams()})
                        OR (${table.parameter} = 'userNote'
                            AND ${inArray(table.value, ['provided', ...reportPlaceholderValues]).inlineParams()})
                        OR (${table.parameter} = 'signalFeedback'
                            AND ${inArray(table.value, [...reviewCheckConstraints.signalFeedback.enum]).inlineParams()})
                    )
                    AND (
                        ${table.unit} = 'count'
                        OR (${table.parameter} <> 'delivery'
                            AND ${table.value} <> 'withheld'
                            AND NOT (${table.parameter} = 'signalFeedback' AND ${table.value} = 'not-evaluated'))
                    )
                )
            `,
        ),
        check(
            'threshold_rules_numeric_valid',
            sql`
                ${table.threshold} NOT IN ('NaN'::float8, 'Infinity'::float8, '-Infinity'::float8)
                AND (
                    (${table.kind} = 'score'
                        AND (${table.metric} <> 'concordance'
                            OR (${table.threshold} >= 0 AND ${table.threshold} <= 100)))
                    OR (
                        ${table.threshold} = trunc(${table.threshold})
                        AND ${table.threshold} >= 0
                        AND ${table.threshold} <= 9007199254740991
                        AND (${table.unit} = 'count' OR ${table.threshold} <= 100)
                    )
                )
            `,
        ),
    ],
);

export type ThresholdPolicy_Select = typeof ThresholdPolicies_Table.$inferSelect;
export type ThresholdPolicy_Insert = typeof ThresholdPolicies_Table.$inferInsert;
export type ThresholdRule_Select = typeof ThresholdRules_Table.$inferSelect;
export type ThresholdRule_Insert = typeof ThresholdRules_Table.$inferInsert;
