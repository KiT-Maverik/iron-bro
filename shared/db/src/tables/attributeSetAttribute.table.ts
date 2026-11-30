import { pgTable, uuid, boolean, integer, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { AttributeSets_Table } from './attributeSet.table';
import { Attributes_Table } from './attribute.table';

export const AttributeSetAttributes_Table = pgTable(
    'attribute_set_attributes',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        attributeSetId: uuid('attribute_set_id').notNull(),

        attributeId: uuid('attribute_id').notNull(),

        required: boolean('required').notNull().default(false),

        filterable: boolean('filterable').notNull().default(false),

        sortOrder: integer('sort_order').notNull().default(0),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'attribute_set_attributes_attribute_set_id_attribute_sets_id_fk',
            columns: [table.attributeSetId],
            foreignColumns: [AttributeSets_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'attribute_set_attributes_attribute_id_attributes_id_fk',
            columns: [table.attributeId],
            foreignColumns: [Attributes_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('attribute_set_attributes_set_attribute_unique_idx').on(
            table.attributeSetId,
            table.attributeId,
        ),

        index('attribute_set_attributes_attribute_set_id_idx').on(table.attributeSetId),

        index('attribute_set_attributes_attribute_id_idx').on(table.attributeId),

        index('attribute_set_attributes_sort_order_idx').on(table.sortOrder),
    ],
);

export type AttributeSetAttribute_Select = typeof AttributeSetAttributes_Table.$inferSelect;
export type AttributeSetAttribute_Insert = typeof AttributeSetAttributes_Table.$inferInsert;
