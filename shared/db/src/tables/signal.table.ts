import type { ArchitectureStyleArray, TechnologyFacetArray } from '../constants/signal.constraints.js';
import type { SignalReporter, SignalSupportingPublication } from '../schemas/signalAttribution.schema.js';

import { inArray, sql } from 'drizzle-orm';
import { check, index, pgEnum, pgTable, text, timestamp, jsonb, uuid } from 'drizzle-orm/pg-core';

import { signalConstraints } from '../constants/signal.constraints.js';
import { ReporterProfiles_Table } from './reporterProfile.table.js';

/** Stable, editorially controlled categories; technology facets remain open text arrays. */
export const SignalCategory_Enum = pgEnum('signal_category', signalConstraints.categories.items.enum);

/** A review signal is an investigation hint, not an automatically confirmed defect. */
export const Signals_Table = pgTable(
    'signals',
    {
        id: text('id').primaryKey(),
        name: text('name').notNull(),
        summary: text('summary').notNull(),
        source: text('source', { enum: signalConstraints.source.enum }).notNull(),
        categories: SignalCategory_Enum('categories')
            .array()
            .notNull()
            .default(sql`ARRAY[]::signal_category[]`),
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
