import { sql } from 'drizzle-orm';
import { check, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { SignalSets_Table } from './signalSet.table.js';

/** A book is a minimal reference to one curated set, not a separate catalog page. */
export const Books_Table = pgTable(
    'books',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        title: text('title').notNull(),
        url: text('url').notNull(),
        signalSetId: text('signal_set_id')
            .notNull()
            .unique()
            .references(() => SignalSets_Table.id, { onDelete: 'restrict' }),
    },
    (table) => [
        check('books_title_nonempty', sql`length(btrim(${table.title})) > 0`),
        check('books_url_nonempty', sql`length(btrim(${table.url})) > 0`),
        check('books_url_http', sql`${table.url} ~* '^https?://[^/?#[:space:]@]+([/?#][^[:space:]]*)?$'`),
    ],
);

export type Book_Select = typeof Books_Table.$inferSelect;
export type Book_Insert = typeof Books_Table.$inferInsert;
