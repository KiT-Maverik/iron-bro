import { index, pgTable, primaryKey, uuid } from 'drizzle-orm/pg-core';
import { Signals_Table } from './signal.table.js';
import { Publications_Table } from './publication.table.js';
/** Supporting is a role of this association, not a publication subtype. */
export const SignalPublications_Table = pgTable(
    'signal_publications',
    {
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'cascade' }),
        publicationId: uuid('publication_id')
            .notNull()
            .references(() => Publications_Table.id, { onDelete: 'cascade' }),
    },
    (table) => [
        primaryKey({ name: 'signal_publications_pk', columns: [table.signalId, table.publicationId] }),
        index('signal_publications_publication_idx').on(table.publicationId),
    ],
);
export type SignalPublication_Select = typeof SignalPublications_Table.$inferSelect;
export type SignalPublication_Insert = typeof SignalPublications_Table.$inferInsert;
