import { index, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';
import { Signals_Table } from './signal.table.js';
import { Sources_Table } from './source.table.js';

export const SignalSources_Table = pgTable(
    'signal_sources',
    {
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'cascade' }),
        sourceId: uuid('source_id')
            .notNull()
            .references(() => Sources_Table.id, { onDelete: 'cascade' }),
    },
    (table) => [
        primaryKey({ name: 'signal_sources_pk', columns: [table.signalId, table.sourceId] }),
        index('signal_sources_source_idx').on(table.sourceId),
    ],
);
export type SignalSource_Select = typeof SignalSources_Table.$inferSelect;
export type SignalSource_Insert = typeof SignalSources_Table.$inferInsert;
