import { pgTable, uuid, text } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

export const Blanks_Table = pgTable('blanks', {
    id: uuid('id').defaultRandom().primaryKey(),

    title: text('title').notNull(),

    description: text('description').notNull(),

    ...logger,
});

export type Blank_Select = typeof Blanks_Table.$inferSelect;
export type Blank_Insert = typeof Blanks_Table.$inferInsert;
