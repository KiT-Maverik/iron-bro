import { sql } from 'drizzle-orm';
import { bigint, check, pgTable, uuid } from 'drizzle-orm/pg-core';

import { SignalSets_Table } from './signalSet.table.js';

/** Legacy MCP-only issuance counter; older rows may include catalog reads. Not authoritative for analytics. */
export const SignalSetStatistics_Table = pgTable(
    'signal_set_statistics',
    {
        setId: uuid('set_id')
            .primaryKey()
            .references(() => SignalSets_Table.id, { onDelete: 'cascade' }),
        deliveryCount: bigint('delivery_count', { mode: 'number' }).notNull().default(0),
    },
    (table) => [check('signal_set_statistics_nonnegative_count', sql`${table.deliveryCount} >= 0`)],
);

export type SignalSetStatistic_Select = typeof SignalSetStatistics_Table.$inferSelect;
export type SignalSetStatistic_Insert = typeof SignalSetStatistics_Table.$inferInsert;
