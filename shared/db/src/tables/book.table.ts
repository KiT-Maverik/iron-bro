import { sql } from 'drizzle-orm';
import { check, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { SignalSets_Table } from './signalSet.table.js';

/** Each book must link to one curated set; a set cannot be owned by two books. */
export const Books_Table = pgTable(
    'books',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        slug: text('slug').notNull().unique(),
        title: text('title').notNull(),
        subtitle: text('subtitle'),
        description: text('description').notNull(),
        authors: text('authors').array().notNull(),
        authorDescription: text('author_description'),
        coverUrl: text('cover_url'),
        url: text('url'),
        isbn: text('isbn'),
        publicationYear: integer('publication_year'),
        signalSetId: text('signal_set_id')
            .notNull()
            .unique()
            .references(() => SignalSets_Table.id, { onDelete: 'restrict' }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        check('books_slug_format', sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
        check('books_title_nonempty', sql`length(btrim(${table.title})) > 0`),
        check('books_description_nonempty', sql`length(btrim(${table.description})) > 0`),
        check('books_authors_nonempty', sql`cardinality(${table.authors}) > 0`),
        check(
            'books_publication_year_valid',
            sql`${table.publicationYear} IS NULL OR ${table.publicationYear} BETWEEN 1 AND 9999`,
        ),
    ],
);

export type Book_Select = typeof Books_Table.$inferSelect;
export type Book_Insert = typeof Books_Table.$inferInsert;
