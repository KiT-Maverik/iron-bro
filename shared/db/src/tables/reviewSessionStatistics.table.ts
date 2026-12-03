import { inArray, sql } from 'drizzle-orm';
import { bigint, check, pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';
import {
    reviewCheckConstraints,
    reviewSessionStatisticParameters,
    reportPlaceholderValues,
} from '../constants/reviewCheck.constraints.js';
import { ReviewSessions_Table } from './reviewSession.table.js';
/** Bounded, rebuildable buckets for ONE logical review; never a polymorphic statistics table. */
export const ReviewSessionStatistics_Table = pgTable(
    'review_session_statistics',
    {
        reviewSessionId: uuid('review_session_id')
            .notNull()
            .references(() => ReviewSessions_Table.id, { onDelete: 'cascade' }),
        parameter: text('parameter', { enum: reviewSessionStatisticParameters }).notNull(),
        value: text('value').notNull(),
        count: bigint('count', { mode: 'number' }).notNull().default(0),
    },
    (table) => [
        primaryKey({
            name: 'review_session_statistics_pk',
            columns: [table.reviewSessionId, table.parameter, table.value],
        }),
        check(
            'review_session_statistics_parameter_valid',
            inArray(table.parameter, [...reviewSessionStatisticParameters]).inlineParams(),
        ),
        check('review_session_statistics_count_nonnegative', sql`${table.count} >= 0`),
        check(
            'review_session_statistics_value_valid',
            sql`
        (${table.parameter} = 'delivery' AND ${table.value} = 'issued')
        OR (${table.parameter} = 'uniqueSignals' AND ${table.value} = 'issued')
        OR (${table.parameter} = 'checkStatus' AND
            ${inArray(table.value, [...reviewCheckConstraints.checkStatus.enum]).inlineParams()})
        OR (${table.parameter} = 'finding' AND
            ${inArray(table.value, ['not-found', 'suspected', 'not-applicable']).inlineParams()})
        OR (${table.parameter} = 'userVerdict' AND
            ${inArray(table.value, [...reviewCheckConstraints.userVerdict.enum]).inlineParams()})
        OR (${table.parameter} = 'fixStatus' AND
            ${inArray(table.value, [...reviewCheckConstraints.fixStatus.enum]).inlineParams()})
        OR (${table.parameter} = 'humanValidation' AND
            ${inArray(table.value, [...reviewCheckConstraints.humanValidation.enum]).inlineParams()})
        OR (${table.parameter} = 'signalFeedback' AND
            ${inArray(table.value, [...reviewCheckConstraints.signalFeedback.enum]).inlineParams()})
        OR (${table.parameter} = 'userNote' AND
            ${inArray(table.value, ['provided', ...reportPlaceholderValues]).inlineParams()})
    `,
        ),
    ],
);
export type ReviewSessionStatistic_Select = typeof ReviewSessionStatistics_Table.$inferSelect;
export type ReviewSessionStatistic_Insert = typeof ReviewSessionStatistics_Table.$inferInsert;
