import { pgTable, uuid, text, uniqueIndex } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

export const AttributeSets_Table = pgTable(
    'attribute_sets',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        code: text('code').notNull(),

        name: text('name').notNull(),

        ...logger,
    },

    (table) => [uniqueIndex('attribute_sets_code_unique_idx').on(table.code)],
);

export type AttributeSet_Select = typeof AttributeSets_Table.$inferSelect;
export type AttributeSet_Insert = typeof AttributeSets_Table.$inferInsert;
