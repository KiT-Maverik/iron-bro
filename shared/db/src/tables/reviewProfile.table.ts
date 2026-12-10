import { sql } from 'drizzle-orm';
import { check, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import type { ArchitectureStyleArray, SignalArea, SignalCategory } from '../constants/signal.constraints.js';
import type { ReviewProjectContext } from './signalDelivery.table';
import { Users_Table } from './user.table';
import type { ReviewBatchSize } from '../constants/reviewSession.constraints.js';
import { reviewProfileConstraints } from '../constants/reviewProfile.constraints.js';

export type ReviewProfileConfig = {
    category?: SignalCategory;
    area?: SignalArea;
    setId?: string;
    architectureStyles?: ArchitectureStyleArray;
    projectContext?: ReviewProjectContext;
    defaultMode?: 'random' | 'balanced' | 'unexplored' | 'regression';
    /** Same canonical numeric options as start_review.batchSize. */
    defaultBatchSize?: ReviewBatchSize;
};

export const ReviewProfiles_Table = pgTable(
    'review_profiles',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        name: text('name').notNull(),
        description: text('description'),
        config: jsonb('config')
            .$type<ReviewProfileConfig>()
            .notNull()
            .default(sql`'{}'::jsonb`),
        revision: integer('revision').notNull().default(1),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        uniqueIndex('review_profiles_owner_name_uq').on(table.userId, table.name),
        index('review_profiles_owner_updated_idx').on(table.userId, table.updatedAt),
        check('review_profiles_name_valid', sql`length(btrim(${table.name})) BETWEEN ${sql.raw(String(reviewProfileConstraints.name.minLength))} AND ${sql.raw(String(reviewProfileConstraints.name.maxLength))}`),
        check(
            'review_profiles_description_valid',
            sql`${table.description} IS NULL OR length(btrim(${table.description})) BETWEEN ${sql.raw(String(reviewProfileConstraints.description.minLength))} AND ${sql.raw(String(reviewProfileConstraints.description.maxLength))}`,
        ),
        check('review_profiles_revision_positive', sql`${table.revision} > 0`),
        check('review_profiles_config_object', sql`jsonb_typeof(${table.config}) = 'object'`),
    ],
);
export type ReviewProfile_Select = typeof ReviewProfiles_Table.$inferSelect;
export type ReviewProfile_Insert = typeof ReviewProfiles_Table.$inferInsert;
