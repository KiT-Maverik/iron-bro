import { index, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';
import { Signals_Table } from './signal.table.js';
import { SignalSets_Table } from './signalSet.table.js';

/** Each link is a real FK; one signal may be in any number of sets. */
export const SignalSetMembers_Table = pgTable(
    'signal_set_members',
    {
        setId: uuid('set_id')
            .notNull()
            .references(() => SignalSets_Table.id, { onDelete: 'cascade' }),
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'cascade' }),
    },
    (table) => [
        primaryKey({ columns: [table.setId, table.signalId], name: 'signal_set_members_pk' }),
        index('signal_set_members_signal_idx').on(table.signalId),
    ],
);

export type SignalSetMember_Select = typeof SignalSetMembers_Table.$inferSelect;
export type SignalSetMember_Insert = typeof SignalSetMembers_Table.$inferInsert;
