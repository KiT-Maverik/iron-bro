import { pgTable, uuid, text, boolean, foreignKey, index } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';
import { artConstraints } from '@constraints/safe';
import { refinementEngine } from '@utils/safe';

import { Users_Table } from './user.table';

const { refine } = refinementEngine(artConstraints);

export const Arts_Table = pgTable(
    'arts',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        authorId: uuid('author_id').notNull(),
        ownerId: uuid('owner_id').notNull(),
        title: text('title').notNull(),
        description: text('description').notNull(),
        style: text('style').array().notNull(),
        tags: text('tags').array().notNull(),
        previewUrl: text('preview_url').notNull(),
        published: boolean('published').notNull().default(false),
        ...logger,
    },

    (table) => [
        ...refine.db(table),

        foreignKey({
            name: 'arts_author_id_users_id_fk',
            columns: [table.authorId],
            foreignColumns: [Users_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'arts_owner_id_users_id_fk',
            columns: [table.ownerId],
            foreignColumns: [Users_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'arts_created_by_id_users_id_fk',
            columns: [table.createdById],
            foreignColumns: [Users_Table.id],
        }).onDelete('restrict'),

        foreignKey({
            name: 'arts_modified_by_id_users_id_fk',
            columns: [table.modifiedById],
            foreignColumns: [Users_Table.id],
        }).onDelete('restrict'),

        index('arts_author_id_idx').on(table.authorId),

        index('arts_owner_id_idx').on(table.ownerId),

        index('arts_created_by_id_idx').on(table.createdById),

        index('arts_modified_by_id_idx').on(table.modifiedById),
    ],
);

export type Art_Select = typeof Arts_Table.$inferSelect;
export type Art_Insert = typeof Arts_Table.$inferInsert;
