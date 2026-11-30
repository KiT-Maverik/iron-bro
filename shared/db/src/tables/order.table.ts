import { pgEnum, pgTable, uuid, text, integer, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { orderConstraints } from '@constraints/safe';
import { logger } from '@constants/restricted';

import { Users_Table } from './user.table';

export const orderStatusEnum = pgEnum('order_status', orderConstraints.orderStatus.enum);

export const paymentStatusEnum = pgEnum('payment_status', orderConstraints.paymentStatus.enum);

export const fulfillmentStatusEnum = pgEnum('fulfillment_status', orderConstraints.fulfillmentStatus.enum);

export const currencyEnum = pgEnum('currency', orderConstraints.currency.enum);

export const Orders_Table = pgTable(
    'orders',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        orderNumber: text('order_number').notNull(),

        userId: uuid('user_id'),

        customerEmail: text('customer_email').notNull(),

        customerName: text('customer_name').notNull(),

        currency: currencyEnum('currency').notNull(),

        subtotalMinor: integer('subtotal_minor').notNull(),

        discountMinor: integer('discount_minor').notNull().default(0),

        shippingMinor: integer('shipping_minor').notNull().default(0),

        taxMinor: integer('tax_minor').notNull().default(0),

        totalMinor: integer('total_minor').notNull(),

        orderStatus: orderStatusEnum('order_status').notNull(),

        paymentStatus: paymentStatusEnum('payment_status').notNull(),

        fulfillmentStatus: fulfillmentStatusEnum('fulfillment_status').notNull(),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'orders_user_id_users_id_fk',
            columns: [table.userId],
            foreignColumns: [Users_Table.id],
        }).onDelete('set null'),

        uniqueIndex('orders_order_number_unique_idx').on(table.orderNumber),

        index('orders_user_id_idx').on(table.userId),

        index('orders_order_status_idx').on(table.orderStatus),

        index('orders_payment_status_idx').on(table.paymentStatus),

        index('orders_fulfillment_status_idx').on(table.fulfillmentStatus),
    ],
);

export type Order_Select = typeof Orders_Table.$inferSelect;
export type Order_Insert = typeof Orders_Table.$inferInsert;
