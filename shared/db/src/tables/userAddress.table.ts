import { sql } from 'drizzle-orm';
import { pgTable, uuid, text, boolean, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Users_Table } from './user.table';

export const UserAddresses_Table = pgTable(
    'user_addresses',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        userId: uuid('user_id').notNull(),

        label: text('label'),

        recipientName: text('recipient_name').notNull(),

        phone: text('phone'),

        countryCode: text('country_code').notNull(),

        region: text('region'),

        city: text('city').notNull(),

        postalCode: text('postal_code').notNull(),

        addressLine1: text('address_line_1').notNull(),

        addressLine2: text('address_line_2'),

        isDefault: boolean('is_default').notNull().default(false),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'user_addresses_user_id_users_id_fk',
            columns: [table.userId],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('user_addresses_user_default_unique_idx')
            .on(table.userId)
            .where(sql`${table.isDefault} = true`),

        index('user_addresses_user_id_idx').on(table.userId),
    ],
);

export type UserAddress_Select = typeof UserAddresses_Table.$inferSelect;
export type UserAddress_Insert = typeof UserAddresses_Table.$inferInsert;
