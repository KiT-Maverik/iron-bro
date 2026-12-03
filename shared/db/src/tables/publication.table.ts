import { sql } from 'drizzle-orm';
import { check, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
/** A reusable cited source, independent from curated books and Signal Sets. */
export const PublicationType_Enum = pgEnum('publication_type', ['book', 'article']);
export const Publications_Table = pgTable(
    'publications',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        slug: text('slug').notNull().unique(),
        type: PublicationType_Enum('type').notNull(),
        title: text('title').notNull(),
        url: text('url'),
        year: integer('year'),
        publisher: text('publisher'),
        authors: text('authors').array(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        // One canonical URL per publication type. Distinct editions need distinct URLs or explicit editorial reconciliation.
        uniqueIndex('publications_type_url_uq').on(table.type, table.url),
        check(
            'publications_slug_format',
            sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(${table.slug}) <= 160`,
        ),
        check(
            'publications_title_valid',
            sql`length(btrim(${table.title})) BETWEEN 1 AND 300 AND ${table.title} !~ '[[:cntrl:]]'`,
        ),
        check('publications_year_valid', sql`${table.year} IS NULL OR ${table.year} BETWEEN 1 AND 9999`),
        check(
            'publications_publisher_valid',
            sql`${table.publisher} IS NULL OR (length(btrim(${table.publisher})) BETWEEN 1 AND 300 AND ${table.publisher} !~ '[[:cntrl:]]')`,
        ),
        check(
            'publications_url_valid',
            sql`${table.url} IS NULL OR (length(${table.url}) <= 2048 AND ${table.url} ~* '^https?://[^/@[:space:]]+([/?#]|$)' AND ${table.url} !~ '[[:cntrl:]]')`,
        ),
        check(
            'publications_authors_limit',
            sql`${table.authors} IS NULL OR (cardinality(${table.authors}) <= 30 AND array_position(${table.authors}, NULL) IS NULL)`,
        ),
    ],
);
export type Publication_Select = typeof Publications_Table.$inferSelect;
export type Publication_Insert = typeof Publications_Table.$inferInsert;
