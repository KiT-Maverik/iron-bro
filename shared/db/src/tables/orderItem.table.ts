import { pgTable, uuid, text, integer, jsonb, foreignKey, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Orders_Table } from './order.table';
import { Products_Table } from './product.table';

export const OrderItems_Table = pgTable(
    'order_items',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        orderId: uuid('order_id').notNull(),

        productId: uuid('product_id'),

        productTitle: text('product_title').notNull(),

        productType: text('product_type').notNull(),

        productPreviewUrl: text('product_preview_url'),

        productOptions: jsonb('product_options').$type<Record<string, unknown>>().notNull(),

        quantity: integer('quantity').notNull(),

        unitPriceMinor: integer('unit_price_minor').notNull(),

        totalPriceMinor: integer('total_price_minor').notNull(),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'order_items_order_id_orders_id_fk',
            columns: [table.orderId],
            foreignColumns: [Orders_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'order_items_product_id_products_id_fk',
            columns: [table.productId],
            foreignColumns: [Products_Table.id],
        }).onDelete('set null'),

        index('order_items_order_id_idx').on(table.orderId),

        index('order_items_product_id_idx').on(table.productId),
    ],
);

export type OrderItem_Select = typeof OrderItems_Table.$inferSelect;
export type OrderItem_Insert = typeof OrderItems_Table.$inferInsert;
