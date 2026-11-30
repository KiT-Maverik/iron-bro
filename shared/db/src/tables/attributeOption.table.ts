import { pgTable, uuid, text, integer, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Attributes_Table } from './attribute.table';

export const AttributeOptions_Table = pgTable(
    'attribute_options',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        attributeId: uuid('attribute_id').notNull(),

        value: text('value').notNull(),

        label: text('label').notNull(),

        sortOrder: integer('sort_order').notNull().default(0),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'attribute_options_attribute_id_attributes_id_fk',
            columns: [table.attributeId],
            foreignColumns: [Attributes_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('attribute_options_attribute_value_unique_idx').on(table.attributeId, table.value),

        index('attribute_options_attribute_id_idx').on(table.attributeId),

        index('attribute_options_sort_order_idx').on(table.sortOrder),
    ],
);

export type AttributeOption_Select = typeof AttributeOptions_Table.$inferSelect;
export type AttributeOption_Insert = typeof AttributeOptions_Table.$inferInsert;
