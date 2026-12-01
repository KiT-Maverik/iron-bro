import { sql, inArray } from 'drizzle-orm';
import { bigint, check, pgTable, primaryKey, text } from 'drizzle-orm/pg-core';

import { reviewStatisticParameters } from '../constants/reviewCheck.constraints.js';
import { Signals_Table } from './signal.table';

/** Rebuildable, bounded-cardinality aggregate of reported check outcomes only. */
export const SignalStatistics_Table = pgTable(
    'signal_statistics',
    {
        signalId: text('signal_id').notNull()
            .references(() => Signals_Table.id, { onDelete: 'cascade' }),
        parameter: text('parameter', { enum: reviewStatisticParameters }).notNull(),
        value: text('value').notNull(),
        count: bigint('count', { mode: 'number' }).notNull().default(0),
    },
    (table) => [
        primaryKey({ name: 'signal_statistics_pk', columns: [table.signalId, table.parameter, table.value] }),
        check('signal_statistics_parameter_valid', inArray(table.parameter, [...reviewStatisticParameters]).inlineParams()),
        check('signal_statistics_nonnegative_count', sql`${table.count} >= 0`),
    ],
);

export type SignalStatistic_Select = typeof SignalStatistics_Table.$inferSelect;
export type SignalStatistic_Insert = typeof SignalStatistics_Table.$inferInsert;
