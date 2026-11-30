import { pgTable, uuid, foreignKey } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Users_Table } from './user.table';

export const Artists_Table = pgTable(
    'artists',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id').notNull().unique(),
        ...logger,
    },

    (table) => [
        foreignKey({
            name: 'artists_user_id_users_id_fk',
            columns: [table.userId],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),
    ],
);

export type Artist_Select = typeof Artists_Table.$inferSelect;
export type Artist_Insert = typeof Artists_Table.$inferInsert;
