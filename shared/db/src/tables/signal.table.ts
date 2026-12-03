import type { ArchitectureStyleArray, TechnologyFacetArray } from '../constants/signal.constraints.js';
import type { SignalReporter, SignalSupportingPublication } from '../schemas/signalAttribution.schema.js';

import { inArray, sql } from 'drizzle-orm';
import { check, index, integer, uniqueIndex, pgEnum, pgTable, text, timestamp, jsonb, uuid } from 'drizzle-orm/pg-core';

import { signalCategoryCodeValues, signalAreaValues, signalConstraints } from '../constants/signal.constraints.js';
import { ReporterProfiles_Table } from './reporterProfile.table.js';

/** Primary problem category and independent review surface(s). */
export const SignalCategory_Enum = pgEnum('signal_primary_category', signalCategoryCodeValues);
export const SignalArea_Enum = pgEnum('signal_area', signalAreaValues);

/** A review signal is an investigation hint, not an automatically confirmed defect. */
export const Signals_Table = pgTable(
    'signals',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        slug: text('slug').notNull().unique(),
        /** Trigger allocates a value on INSERT; NULL default keeps Drizzle inserts optional. */
        index: integer('index').notNull().default(sql`NULL`),
        name: text('name').notNull(),
        summary: text('summary').notNull(),
        source: text('source', { enum: signalConstraints.source.enum }).notNull(),
        category: SignalCategory_Enum('category').notNull(),
        areas: SignalArea_Enum('areas').array().notNull(),
        architectureStyles: text('architecture_styles')
            .array()
            .$type<ArchitectureStyleArray>()
            .notNull()
            .default(sql`ARRAY[]::text[]`),
        languages: text('languages')
            .array()
            .$type<TechnologyFacetArray<'languages'>>()
            .notNull()
            .default(sql`ARRAY[]::text[]`),
        frameworks: text('frameworks')
            .array()
            .$type<TechnologyFacetArray<'frameworks'>>()
            .notNull()
            .default(sql`ARRAY[]::text[]`),
        runtimes: text('runtimes')
            .array()
            .$type<TechnologyFacetArray<'runtimes'>>()
            .notNull()
            .default(sql`ARRAY[]::text[]`),
        ecosystems: text('ecosystems')
            .array()
            .$type<TechnologyFacetArray<'ecosystems'>>()
            .notNull()
            .default(sql`ARRAY[]::text[]`),
        tools: text('tools')
            .array()
            .$type<TechnologyFacetArray<'tools'>>()
            .notNull()
            .default(sql`ARRAY[]::text[]`),
        agentEnvironments: text('agent_environments')
            .array()
            .$type<TechnologyFacetArray<'agentEnvironments'>>()
            .notNull()
            .default(sql`ARRAY[]::text[]`),
        description: text('description'),
        problem: text('problem').notNull(),
        consequences: text('consequences').notNull(),
        detection: text('detection').notNull(),
        remediation: text('remediation').notNull(),
        exceptions: text('exceptions').notNull(),
        /** Nullable SQL column; authoring must explicitly supply publications or null. */
        supportingPublications: jsonb('supporting_publications').$type<SignalSupportingPublication[]>(),
        /** Nullable SQL column; authoring must explicitly supply a reporter or null. */
        reporter: jsonb('reporter').$type<SignalReporter>(),
        /** Private account link; present only after explicit attribution consent. */
        reporterUserId: uuid('reporter_user_id').references(() => ReporterProfiles_Table.userId, {
            onDelete: 'set null',
        }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        index('signals_reporter_user_idx').on(table.reporterUserId),
        check('signals_slug_format', sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*
        index('signals_category_idx').on(table.category),
        uniqueIndex('signals_category_index_uq').on(table.category, table.index),
        check('signals_index_positive', sql`${table.index} > 0`),
        check('signals_areas_nonempty', sql`cardinality(${table.areas}) > 0`),
        check('signals_cross_cutting_exclusive', sql`NOT ('cross-cutting' = ANY(${table.areas})) OR cardinality(${table.areas}) = 1`),
        check(
            'signals_supporting_publications_array',
            sql`${table.supportingPublications} IS NULL OR jsonb_typeof(${table.supportingPublications}) = 'array'`,
        ),
        check('signals_reporter_object', sql`${table.reporter} IS NULL OR jsonb_typeof(${table.reporter}) = 'object'`),
        check('signals_source_valid', inArray(table.source, [...signalConstraints.source.enum]).inlineParams()),
        check(
            'signals_languages_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.languages})) OR ${table.languages} = ARRAY['agnostic']::text[]`,
        ),
        check(
            'signals_frameworks_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.frameworks})) OR ${table.frameworks} = ARRAY['agnostic']::text[]`,
        ),
        check(
            'signals_architecture_styles_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.architectureStyles})) OR ${table.architectureStyles} = ARRAY['agnostic']::text[]`,
        ),
    ],
);

export type Signal_Select = typeof Signals_Table.$inferSelect;
export type Signal_Insert = typeof Signals_Table.$inferInsert;
 AND length(${table.slug}) <= 160`),
        index('signals_category_idx').on(table.category),
        uniqueIndex('signals_category_index_uq').on(table.category, table.index),
        check('signals_index_positive', sql`${table.index} > 0`),
        check('signals_areas_nonempty', sql`cardinality(${table.areas}) > 0`),
        check('signals_cross_cutting_exclusive', sql`NOT ('cross-cutting' = ANY(${table.areas})) OR cardinality(${table.areas}) = 1`),
        check(
            'signals_supporting_publications_array',
            sql`${table.supportingPublications} IS NULL OR jsonb_typeof(${table.supportingPublications}) = 'array'`,
        ),
        check('signals_reporter_object', sql`${table.reporter} IS NULL OR jsonb_typeof(${table.reporter}) = 'object'`),
        check('signals_source_valid', inArray(table.source, [...signalConstraints.source.enum]).inlineParams()),
        check(
            'signals_languages_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.languages})) OR ${table.languages} = ARRAY['agnostic']::text[]`,
        ),
        check(
            'signals_frameworks_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.frameworks})) OR ${table.frameworks} = ARRAY['agnostic']::text[]`,
        ),
        check(
            'signals_architecture_styles_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.architectureStyles})) OR ${table.architectureStyles} = ARRAY['agnostic']::text[]`,
        ),
    ],
);

export type Signal_Select = typeof Signals_Table.$inferSelect;
export type Signal_Insert = typeof Signals_Table.$inferInsert;
