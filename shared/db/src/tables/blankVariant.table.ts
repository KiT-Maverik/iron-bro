import { pgEnum, pgTable, uuid, text, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Blanks_Table } from './blank.table';

export const blankVariantStatusEnum = pgEnum('blank_variant_status', [
    'DRAFT',
    'ACTIVE',
    'ARCHIVED',
    'DISCONTINUED',
]);

export const BlankVariants_Table = pgTable(
    'blank_variants',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        blankId: uuid('blank_id').notNull(),

        code: text('code').notNull(),

        status: blankVariantStatusEnum('status').notNull().default('ACTIVE'),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'blank_variants_blank_id_blanks_id_fk',
            columns: [table.blankId],
            foreignColumns: [Blanks_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('blank_variants_blank_code_unique_idx').on(table.blankId, table.code),

        index('blank_variants_blank_id_idx').on(table.blankId),

        index('blank_variants_status_idx').on(table.status),
    ],
);

export type BlankVariant_Select = typeof BlankVariants_Table.$inferSelect;
export type BlankVariant_Insert = typeof BlankVariants_Table.$inferInsert;
