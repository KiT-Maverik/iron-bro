import { pgTable, uuid, foreignKey, uniqueIndex, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Users_Table } from './user.table';
import { Arts_Table } from './art.table';

export const ArtLikes_Table = pgTable(
    'art_likes',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        artId: uuid('art_id').notNull(),
        createdAt: logger.createdAt,
        createdById: logger.createdById,
    },

    (table) => [
        foreignKey({
            name: 'art_likes_created_by_id_users_id_fk',
            columns: [table.createdById],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),

        foreignKey({
            name: 'art_likes_art_id_arts_id_fk',
            columns: [table.artId],
            foreignColumns: [Arts_Table.id],
        }).onDelete('cascade'),

        uniqueIndex('art_likes_user_art_unique_idx').on(table.createdById, table.artId),

        index('art_likes_art_id_idx').on(table.artId),

        index('art_likes_created_by_id_idx').on(table.createdById),
    ],
);

export type ArtLike_Select = typeof ArtLikes_Table.$inferSelect;
export type ArtLike_Insert = typeof ArtLikes_Table.$inferInsert;
