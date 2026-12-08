import { sql, inArray } from 'drizzle-orm';
import { check, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

export const sourceTypes = ['book', 'article', 'repository'] as const;

/** Canonical bibliography / Git URL. Affiliations reference public Signal Set UUIDs. */
export const Sources_Table = pgTable(
    'sources',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        type: text('type', { enum: sourceTypes }).notNull(),
        title: text('title').notNull(),
        url: text('url'),
        affiliations: uuid('affiliations')
            .array()
            .notNull()
            .default(sql`'{}'::uuid[]`),
        lastReviewedCommitSha: text('last_reviewed_commit_sha'),
    },
    (table) => [
        uniqueIndex('sources_type_url_uq').on(table.type, table.url),
        check('sources_type_valid', inArray(table.type, [...sourceTypes]).inlineParams()),
        check('sources_repository_url_required', sql`${table.type} <> 'repository' OR ${table.url} IS NOT NULL`),
        check(
            'sources_title_valid',
            sql`length(btrim(${table.title})) BETWEEN 1 AND 300 AND ${table.title} !~ '[[:cntrl:]]'`,
        ),
        check(
            'sources_url_valid',
            sql`${table.url} IS NULL OR (length(${table.url}) <= 2048 AND ${table.url} ~* '^https?://[^/@[:space:]]+([/?#]|$)' AND ${table.url} !~ '[[:cntrl:]]')`,
        ),
        check(
            'sources_commit_repository_only',
            sql`${table.lastReviewedCommitSha} IS NULL OR (${table.type} = 'repository' AND ${table.lastReviewedCommitSha} ~ '^[0-9a-f]{40}([0-9a-f]{24})?$')`,
        ),
    ],
);
export type Source_Select = typeof Sources_Table.$inferSelect;
export type Source_Insert = typeof Sources_Table.$inferInsert;
