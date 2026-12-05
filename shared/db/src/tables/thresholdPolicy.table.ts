import { sql } from 'drizzle-orm';
import { check, doublePrecision, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { signalStatisticParameters } from '../constants/reviewCheck.constraints.js';
import { Users_Table } from './user.table';

/** Durable owner policy, including a revision when all rules are cleared. */
export const ThresholdPolicies_Table = pgTable(
    'threshold_policies',
    {
        userId: uuid('user_id').primaryKey().references(() => Users_Table.id, { onDelete: 'cascade' }),
        revision: integer('revision').notNull().default(0),
        updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    },
    () => [check('threshold_policies_revision_valid', sql.raw('revision >= 0'))],
);

/** Normalized AND rules; score dimensions cannot masquerade as statistic buckets. */
export const ThresholdRules_Table = pgTable(
    'threshold_rules',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        policyUserId: uuid('policy_user_id').notNull().references(() => ThresholdPolicies_Table.userId, { onDelete: 'cascade' }),
        position: integer('position').notNull(),
        kind: text('kind', { enum: ['statistic', 'score'] }).notNull(),
        parameter: text('parameter', { enum: signalStatisticParameters }),
        value: text('value'),
        unit: text('unit', { enum: ['count', 'percent'] }),
        metric: text('metric', { enum: ['weight', 'rating', 'performanceScore'] }),
        operator: text('operator', { enum: ['lt', 'lte', 'eq', 'neq', 'gte', 'gt'] }).notNull(),
        threshold: doublePrecision('threshold').notNull(),
    },
    (table) => [
        uniqueIndex('threshold_rules_policy_position_uq').on(table.policyUserId, table.position),
        index('threshold_rules_policy_idx').on(table.policyUserId),
        check('threshold_rules_position_valid', sql.raw('position >= 0 AND position < 64')),
        check('threshold_rules_operator_valid', sql.raw('"operator" IN (\'lt\',\'lte\',\'eq\',\'neq\',\'gte\',\'gt\')')),
        check('threshold_rules_dimensions_valid', sql.raw(
            "(kind = 'score' AND metric IN ('weight','rating','performanceScore') AND parameter IS NULL AND value IS NULL AND unit IS NULL) OR " +
            "(kind = 'statistic' AND metric IS NULL AND parameter IS NOT NULL AND value IS NOT NULL AND unit IS NOT NULL AND unit IN ('count','percent') AND (" +
            "(parameter = 'delivery' AND value = 'served') OR " +
            "(parameter = 'checkStatus' AND value IN ('checked','skipped','withheld')) OR " +
            "(parameter = 'finding' AND value IN ('not-found','suspected','not-applicable','skipped','withheld')) OR " +
            "(parameter = 'userVerdict' AND value IN ('confirmed','false-positive','irrelevant','trivial','spam','skipped','withheld')) OR " +
            "(parameter = 'fixStatus' AND value IN ('deferred','wont-fix','fixed','skipped','withheld')) OR " +
            "(parameter = 'userNote' AND value IN ('provided','skipped','withheld')) OR " +
            "(parameter = 'signalFeedback' AND value IN ('ok','incorrect','incorrect-classification','incomplete','unclear','duplicate','ai-slop','not-evaluated','withheld'))" +
            ") AND (unit = 'count' OR (parameter <> 'delivery' AND value <> 'withheld' AND NOT (parameter = 'signalFeedback' AND value = 'not-evaluated'))))"
        )),
        check('threshold_rules_numeric_valid', sql.raw(
            "threshold NOT IN ('NaN'::float8,'Infinity'::float8,'-Infinity'::float8) AND " +
            "(kind = 'score' OR (threshold = trunc(threshold) AND threshold >= 0 AND threshold <= 9007199254740991 " +
            "AND (unit = 'count' OR threshold <= 100)))"
        )),
    ],
);

export type ThresholdPolicy_Select = typeof ThresholdPolicies_Table.$inferSelect;
export type ThresholdPolicy_Insert = typeof ThresholdPolicies_Table.$inferInsert;
export type ThresholdRule_Select = typeof ThresholdRules_Table.$inferSelect;
export type ThresholdRule_Insert = typeof ThresholdRules_Table.$inferInsert;
