import { sql } from 'drizzle-orm';
import {
    pgTable,
    uuid,
    text,
    doublePrecision,
    boolean,
    foreignKey,
    uniqueIndex,
    index,
    check,
} from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { BlankVariants_Table } from './blankVariant.table';
import { Attributes_Table } from './attribute.table';
import { AttributeOptions_Table } from './attributeOption.table';

export const BlankVariantAttributeValues_Table = pgTable(
    'blank_variant_attribute_values',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        blankVariantId: uuid('blank_variant_id').notNull(),

        attributeId: uuid('attribute_id').notNull(),

        valueText: text('value_text'),

        valueNumber: doublePrecision('value_number'),

        valueBoolean: boolean('value_boolean'),

        optionId: uuid('option_id'),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'blank_variant_attribute_values_blank_variant_id_blank_variants_id_fk',
            columns: [table.blankVariantId],
            foreignColumns: [BlankVariants_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'blank_variant_attribute_values_attribute_id_attributes_id_fk',
            columns: [table.attributeId],
            foreignColumns: [Attributes_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'blank_variant_attribute_values_option_id_attribute_options_id_fk',
            columns: [table.optionId],
            foreignColumns: [AttributeOptions_Table.id],
        }).onDelete('restrict'),

        check(
            'blank_variant_attribute_values_single_value_check',
            sql`num_nonnulls(${table.valueText}, ${table.valueNumber}, ${table.valueBoolean}, ${table.optionId}) = 1`,
        ),

        uniqueIndex('blank_variant_attribute_values_variant_attribute_unique_idx')
            .on(table.blankVariantId, table.attributeId)
            .where(sql`${table.optionId} is null`),

        uniqueIndex('blank_variant_attribute_values_variant_attribute_option_unique_idx')
            .on(table.blankVariantId, table.attributeId, table.optionId)
            .where(sql`${table.optionId} is not null`),

        index('blank_variant_attribute_values_blank_variant_id_idx').on(table.blankVariantId),

        index('blank_variant_attribute_values_attribute_id_idx').on(table.attributeId),

        index('blank_variant_attribute_values_option_id_idx').on(table.optionId),
    ],
);

export type BlankVariantAttributeValue_Select = typeof BlankVariantAttributeValues_Table.$inferSelect;
export type BlankVariantAttributeValue_Insert = typeof BlankVariantAttributeValues_Table.$inferInsert;
