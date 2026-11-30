import { pgTable, uuid, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Blanks_Table } from './blank.table';
import { AttributeSets_Table } from './attributeSet.table';

export const BlankAttributeSets_Table = pgTable(
    'blank_attribute_sets',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        blankId: uuid('blank_id').notNull(),

        attributeSetId: uuid('attribute_set_id').notNull(),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'blank_attribute_sets_blank_id_blanks_id_fk',
            columns: [table.blankId],
            foreignColumns: [Blanks_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'blank_attribute_sets_attribute_set_id_attribute_sets_id_fk',
            columns: [table.attributeSetId],
            foreignColumns: [AttributeSets_Table.id],
        }).onDelete('restrict'),

        uniqueIndex('blank_attribute_sets_blank_attribute_set_unique_idx').on(table.blankId, table.attributeSetId),

        index('blank_attribute_sets_attribute_set_id_idx').on(table.attributeSetId),
    ],
);

export type BlankAttributeSet_Select = typeof BlankAttributeSets_Table.$inferSelect;
export type BlankAttributeSet_Insert = typeof BlankAttributeSets_Table.$inferInsert;
