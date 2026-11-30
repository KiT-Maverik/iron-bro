import { pgEnum, pgTable, uuid, text, boolean, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { attributeConstraints } from '@constraints/safe';
import { logger } from '@constants/restricted';

export const attributeDataTypeEnum = pgEnum('attribute_data_type', attributeConstraints.dataType.enum);

export const Attributes_Table = pgTable(
    'attributes',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        code: text('code').notNull(),

        name: text('name').notNull(),

        dataType: attributeDataTypeEnum('data_type').notNull(),

        unit: text('unit'),

        filterable: boolean('filterable').notNull().default(false),

        comparable: boolean('comparable').notNull().default(false),

        searchable: boolean('searchable').notNull().default(false),

        ...logger,
    },

    (table) => [
        uniqueIndex('attributes_code_unique_idx').on(table.code),

        index('attributes_data_type_idx').on(table.dataType),

        index('attributes_filterable_idx').on(table.filterable),
    ],
);

export type Attribute_Select = typeof Attributes_Table.$inferSelect;
export type Attribute_Insert = typeof Attributes_Table.$inferInsert;
