import { sql } from 'drizzle-orm';
import { bigint, check, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { newsConstraints, newsCategories } from '../constants/news.constraints.js';

/** Editorial news shared by humans and MCP agents; IDs are also delivery cursors. */
export const News_Table = pgTable(
    'news',
    {
        id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
        title: text('title').notNull(),
        category: text('category', { enum: newsCategories }).notNull().default('info'),
        description: text('description').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        check('news_category_valid', sql`${table.category} IN ('info', 'mcp', 'agents', 'signals', 'benchmarks', 'updates')`),
        check(
            'news_title_length',
            sql`length(${table.title}) BETWEEN ${sql.raw(String(newsConstraints.title.minLength))} AND ${sql.raw(String(newsConstraints.title.maxLength))} AND length(btrim(${table.title})) > 0`,
        ),
        check(
            'news_description_length',
            sql`length(${table.description}) BETWEEN ${sql.raw(String(newsConstraints.description.minLength))} AND ${sql.raw(String(newsConstraints.description.maxLength))} AND length(btrim(${table.description})) > 0`,
        ),
    ],
);
export type News_Select = typeof News_Table.$inferSelect;
