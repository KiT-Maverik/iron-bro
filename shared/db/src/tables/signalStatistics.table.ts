import { sql, inArray } from 'drizzle-orm';
import { bigint, check, pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';

import {
    reportPlaceholderValues,
    reportedCheckStatuses,
    reviewCheckConstraints,
    signalStatisticParameters,
} from '../constants/reviewCheck.constraints.js';
import { Signals_Table } from './signal.table';

/** Rebuildable, bounded-cardinality aggregate of lifetime deliveries and reported check outcomes. */
export const SignalStatistics_Table = pgTable(
    'signal_statistics',
    {
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'cascade' }),
        parameter: text('parameter', { enum: signalStatisticParameters }).notNull(),
        value: text('value').notNull(),
        count: bigint('count', { mode: 'number' }).notNull().default(0),
    },
    (table) => [
        primaryKey({ name: 'signal_statistics_pk', columns: [table.signalId, table.parameter, table.value] }),
        check(
            'signal_statistics_parameter_valid',
            inArray(table.parameter, [...signalStatisticParameters]).inlineParams(),
        ),
        check('signal_statistics_nonnegative_count', sql`${table.count} >= 0`),
        // Reject arbitrary text, especially potentially sensitive free-form notes.
        check(
            'signal_statistics_value_valid',
            sql`
            (${table.parameter} = 'delivery' AND ${table.value} = 'served')
            OR (${table.parameter} = 'checkStatus' AND
                ${inArray(table.value, [...reportedCheckStatuses]).inlineParams()})
            OR (${table.parameter} = 'finding' AND
                ${inArray(table.value, [...reviewCheckConstraints.finding.enum]).inlineParams()})
            OR (${table.parameter} = 'userVerdict' AND
                ${inArray(table.value, [...reviewCheckConstraints.userVerdict.enum]).inlineParams()})
            OR (${table.parameter} = 'agentProposition' AND
                ${inArray(table.value, [...reviewCheckConstraints.agentProposition.enum]).inlineParams()})
            OR (${table.parameter} = 'verdictAgreement' AND
                ${inArray(table.value, ['agree', 'disagree']).inlineParams()})
            OR (${table.parameter} = 'fixStatus' AND
                ${inArray(table.value, [...reviewCheckConstraints.fixStatus.enum]).inlineParams()})
            OR (${table.parameter} = 'userNote' AND
                ${inArray(table.value, ['provided', ...reportPlaceholderValues]).inlineParams()})
            OR (${table.parameter} = 'signalFeedback' AND
                ${inArray(table.value, [...reviewCheckConstraints.signalFeedback.enum]).inlineParams()})
        `,
        ),
    ],
);

export type SignalStatistic_Select = typeof SignalStatistics_Table.$inferSelect;
export type SignalStatistic_Insert = typeof SignalStatistics_Table.$inferInsert;
