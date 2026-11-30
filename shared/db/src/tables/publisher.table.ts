import { pgTable, uuid, foreignKey } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Users_Table } from './user.table';

export const Publishers_Table = pgTable(
    'publishers',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        userId: uuid('user_id').notNull().unique(),

        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'publishers_user_id_users_id_fk',
            columns: [table.userId],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),
    ],
);

export type Publisher_Select = typeof Publishers_Table.$inferSelect;
export type Publisher_Insert = typeof Publishers_Table.$inferInsert;
