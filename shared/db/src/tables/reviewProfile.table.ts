import { sql } from 'drizzle-orm';
import { check, foreignKey, index, integer, pgTable, text, timestamp, unique, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import type { ArchitectureStyleArray, SignalArea, SignalCategory } from '../constants/signal.constraints.js';
import type { ReviewProjectContext } from './signalDelivery.table';
import { Users_Table } from './user.table';
import { SignalCategory_Enum, SignalArea_Enum } from './signal.table';
import { SignalSets_Table } from './signalSet.table';
import { PrivateSignalSets_Table } from './privateSignalSet.table';
import { reviewBatchSizes, type ReviewBatchSize } from '../constants/reviewSession.constraints.js';
import { reviewProfileConstraints } from '../constants/reviewProfile.constraints.js';

/** Typed, partial defaults; only membership in Signal Sets uses a junction table. */
export type ReviewProfileConfig = {
    categories?: SignalCategory[];
    areas?: SignalArea[];
    setIds?: string[];
    architectureStyles?: ArchitectureStyleArray;
    projectContext?: ReviewProjectContext;
    defaultMode?: 'random' | 'balanced' | 'unexplored' | 'regression';
    defaultBatchSize?: ReviewBatchSize;
};

const emptyTextArray = sql`ARRAY[]::text[]`;
/** Column arrays store the single 'withheld' sentinel for undisclosed technology facets. */
export const ReviewProfiles_Table = pgTable(
    'review_profiles',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id').notNull().references(() => Users_Table.id, { onDelete: 'cascade' }),
        name: text('name').notNull(),
        description: text('description'),
        categories: SignalCategory_Enum('categories').array().notNull().default(sql`ARRAY[]::signal_primary_category[]`),
        areas: SignalArea_Enum('areas').array().notNull().default(sql`ARRAY[]::signal_area[]`),
        architectureStyles: text('architecture_styles').array().notNull().default(emptyTextArray),
        languages: text('languages').array().notNull().default(emptyTextArray),
        frameworks: text('frameworks').array().notNull().default(emptyTextArray),
        runtimes: text('runtimes').array().notNull().default(emptyTextArray),
        ecosystems: text('ecosystems').array().notNull().default(emptyTextArray),
        tools: text('tools').array().notNull().default(emptyTextArray),
        agentEnvironments: text('agent_environments').array().notNull().default(emptyTextArray),
        defaultMode: text('default_mode', { enum: ['random', 'balanced', 'unexplored', 'regression'] }),
        defaultBatchSize: integer('default_batch_size'),
        revision: integer('revision').notNull().default(1),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
    },
    (table) => [
        uniqueIndex('review_profiles_owner_name_uq').on(table.userId, table.name),
        unique('review_profiles_id_owner_uq').on(table.id, table.userId),
        index('review_profiles_owner_updated_idx').on(table.userId, table.updatedAt),
        check('review_profiles_name_valid', sql`length(btrim(${table.name})) BETWEEN ${sql.raw(String(reviewProfileConstraints.name.minLength))} AND ${sql.raw(String(reviewProfileConstraints.name.maxLength))}`),
        check('review_profiles_description_valid', sql`${table.description} IS NULL OR length(btrim(${table.description})) BETWEEN ${sql.raw(String(reviewProfileConstraints.description.minLength))} AND ${sql.raw(String(reviewProfileConstraints.description.maxLength))}`),
        check('review_profiles_revision_positive', sql`${table.revision} > 0`),
        check('review_profiles_default_mode_valid', sql`${table.defaultMode} IS NULL OR ${table.defaultMode} IN ('random', 'balanced', 'unexplored', 'regression')`),
        check('review_profiles_default_batch_size_valid', sql`${table.defaultBatchSize} IS NULL OR ${table.defaultBatchSize} IN (${sql.raw(reviewBatchSizes.join(', '))})`),
        check('review_profiles_architecture_count_valid', sql`cardinality(${table.architectureStyles}) <= 16`),
        ...(['architectureStyles', 'languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments'] as const).map((key) =>
            check(`review_profiles_${key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}_sentinel_valid`, sql`NOT ('withheld' = ANY(${table[key]})) OR ${table[key]} = ARRAY['withheld']::text[]`),
        ),
        ...(['architectureStyles', 'languages', 'frameworks'] as const).map((key) =>
            check(`review_profiles_${key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}_agnostic_valid`, sql`NOT ('agnostic' = ANY(${table[key]})) OR ${table[key]} = ARRAY['agnostic']::text[]`),
        ),
    ],
);

/** Public and private sets are separate FK targets; XOR ensures exactly one is referenced. */
export const ReviewProfileSets_Table = pgTable(
    'review_profile_sets',
    {
        reviewProfileId: uuid('review_profile_id').notNull(),
        userId: uuid('user_id').notNull(),
        publicSetId: uuid('public_set_id').references(() => SignalSets_Table.id, { onDelete: 'restrict' }),
        privateSetId: uuid('private_set_id'),
    },
    (table) => [
        check('review_profile_sets_one_target', sql`(${table.publicSetId} IS NULL) <> (${table.privateSetId} IS NULL)`),
        foreignKey({
            name: 'review_profile_sets_owner_profile_fk',
            columns: [table.reviewProfileId, table.userId],
            foreignColumns: [ReviewProfiles_Table.id, ReviewProfiles_Table.userId],
        }).onDelete('cascade'),
        foreignKey({
            name: 'review_profile_sets_owner_private_fk',
            columns: [table.privateSetId, table.userId],
            foreignColumns: [PrivateSignalSets_Table.id, PrivateSignalSets_Table.userId],
        }).onDelete('cascade'),
        uniqueIndex('review_profile_sets_public_uq').on(table.reviewProfileId, table.publicSetId),
        uniqueIndex('review_profile_sets_private_uq').on(table.reviewProfileId, table.privateSetId),
        index('review_profile_sets_public_idx').on(table.publicSetId),
        index('review_profile_sets_private_idx').on(table.privateSetId),
    ],
);
export type ReviewProfile_Select = typeof ReviewProfiles_Table.$inferSelect;
export type ReviewProfile_Insert = typeof ReviewProfiles_Table.$inferInsert;
