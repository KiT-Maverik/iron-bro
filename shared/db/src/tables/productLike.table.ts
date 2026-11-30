import { pgTable, uuid, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Users_Table } from './user.table';
import { Products_Table } from './product.table';

export const ProductLikes_Table = pgTable(
    'product_likes',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        productId: uuid('product_id').notNull(),

        createdAt: logger.createdAt,

        createdById: logger.createdById,
    },

    (table) => [
        foreignKey({
            name: 'product_likes_created_by_id_users_id_fk',
            columns: [table.createdById],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'product_likes_product_id_products_id_fk',
            columns: [table.productId],
            foreignColumns: [Products_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('product_likes_user_product_unique_idx').on(table.createdById, table.productId),

        index('product_likes_product_id_idx').on(table.productId),
        index('product_likes_created_by_id_idx').on(table.createdById),
    ],
);

export type ProductLike_Select = typeof ProductLikes_Table.$inferSelect;
export type ProductLike_Insert = typeof ProductLikes_Table.$inferInsert;
