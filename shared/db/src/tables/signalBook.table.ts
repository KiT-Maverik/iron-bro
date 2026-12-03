import { inArray } from 'drizzle-orm';
import { check, index, pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';
import { signalBookRelationships } from '../constants/book.constraints.js';
import { Books_Table } from './book.table.js';
import { Signals_Table } from './signal.table.js';

/** A signal can cite multiple books without duplicated catalog signals. */
export const SignalBooks_Table = pgTable(
    'signal_books',
    {
        bookId: uuid('book_id')
            .notNull()
            .references(() => Books_Table.id, { onDelete: 'cascade' }),
        signalId: text('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'cascade' }),
        relationship: text('relationship', { enum: signalBookRelationships }).notNull(),
    },
    (table) => [
        primaryKey({ name: 'signal_books_pk', columns: [table.bookId, table.signalId] }),
        index('signal_books_signal_id_idx').on(table.signalId),
        check(
            'signal_books_relationship_valid',
            inArray(table.relationship, [...signalBookRelationships]).inlineParams(),
        ),
    ],
);

export type SignalBook_Select = typeof SignalBooks_Table.$inferSelect;
export type SignalBook_Insert = typeof SignalBooks_Table.$inferInsert;
