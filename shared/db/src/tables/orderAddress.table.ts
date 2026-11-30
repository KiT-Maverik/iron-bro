import { pgTable, uuid, text, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Orders_Table } from './order.table';

export const OrderAddresses_Table = pgTable(
    'order_addresses',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        orderId: uuid('order_id').notNull(),

        type: text('type').notNull(),

        recipientName: text('recipient_name').notNull(),

        phone: text('phone'),

        countryCode: text('country_code').notNull(),

        region: text('region'),

        city: text('city').notNull(),

        postalCode: text('postal_code').notNull(),

        addressLine1: text('address_line_1').notNull(),

        addressLine2: text('address_line_2'),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'order_addresses_order_id_orders_id_fk',
            columns: [table.orderId],
            foreignColumns: [Orders_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('order_addresses_order_type_unique_idx').on(table.orderId, table.type),

        index('order_addresses_order_id_idx').on(table.orderId),
    ],
);

export type OrderAddress_Select = typeof OrderAddresses_Table.$inferSelect;
export type OrderAddress_Insert = typeof OrderAddresses_Table.$inferInsert;
