import { sql } from 'drizzle-orm';
import { pgTable, uuid, foreignKey, uniqueIndex, index, check } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Users_Table } from './user.table';
import { Arts_Table } from './art.table';
import { Products_Table } from './product.table';

export const Pins_Table = pgTable(
    'pins',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        userId: uuid('user_id').notNull(),

        artId: uuid('art_id'),

        productId: uuid('product_id'),

        siteId: uuid('site_id'),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'pins_user_id_users_id_fk',
            columns: [table.userId],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'pins_art_id_arts_id_fk',
            columns: [table.artId],
            foreignColumns: [Arts_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'pins_product_id_products_id_fk',
            columns: [table.productId],
            foreignColumns: [Products_Table.id],
        }).onDelete('cascade'),

        check('pins_single_target_check', sql`num_nonnulls(${table.artId}, ${table.productId}, ${table.siteId}) = 1`),

        uniqueIndex('pins_user_art_unique_idx')
            .on(table.userId, table.artId)
            .where(sql`${table.artId} is not null`),

        uniqueIndex('pins_user_product_unique_idx')
            .on(table.userId, table.productId)
            .where(sql`${table.productId} is not null`),

        uniqueIndex('pins_user_site_unique_idx')
            .on(table.userId, table.siteId)
            .where(sql`${table.siteId} is not null`),

        index('pins_user_id_idx').on(table.userId),

        index('pins_art_id_idx').on(table.artId),

        index('pins_product_id_idx').on(table.productId),

        index('pins_site_id_idx').on(table.siteId),
    ],
);

export type Pin_Select = typeof Pins_Table.$inferSelect;
export type Pin_Insert = typeof Pins_Table.$inferInsert;
