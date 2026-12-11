import { pgTable, primaryKey, timestamp, bigint, uuid } from 'drizzle-orm/pg-core';
import { Meatbags_Table } from './agentIdentity.table.js';
import { News_Table } from './news.table.js';

/** Individual human read receipts, independent of the legacy/all-read watermark. */
export const NewsReads_Table = pgTable(
    'meatbag_news_reads',
    {
        meatbagId: uuid('meatbag_id').notNull().references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        newsId: bigint('news_id', { mode: 'number' }).notNull().references(() => News_Table.id, { onDelete: 'cascade' }),
        readAt: timestamp('read_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [primaryKey({ columns: [t.meatbagId, t.newsId] })],
);
