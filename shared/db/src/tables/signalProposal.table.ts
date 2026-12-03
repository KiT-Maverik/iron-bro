import type { ArchitectureStyleArray, TechnologyFacetArray } from '../constants/signal.constraints.js';
import type { SignalReporter, SignalSupportingPublication } from '../schemas/signalAttribution.schema.js';

import { inArray, sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uuid, jsonb } from 'drizzle-orm/pg-core';

import { signalProposalConstraints } from '../constants/signalProposal.constraints.js';

import { SignalArea_Enum, SignalCategory_Enum, Signals_Table } from './signal.table';
import { ReporterProfiles_Table } from './reporterProfile.table';

/** Editorial inbox; proposals never become published signals without approval. */
export const SignalProposals_Table = pgTable(
    'signal_proposals',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        status: text('status', { enum: signalProposalConstraints.status.enum }).notNull().default('pending'),
        approvedSignalId: text('approved_signal_id').references(() => Signals_Table.id, { onDelete: 'restrict' }),
        name: text('name').notNull(),
        summary: text('summary').notNull(),
        source: text('source', { enum: signalProposalConstraints.source.enum }).notNull(),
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
        /** Historical attribution snapshots are preserved; new submissions use the profile link. */
        reporter: jsonb('reporter').$type<SignalReporter>(),
        reporterUserId: uuid('reporter_user_id').references(() => ReporterProfiles_Table.userId, {
            onDelete: 'set null',
        }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    },
    (table) => [
        index('signal_proposals_status_created_idx').on(table.status, table.createdAt),
        index('signal_proposals_reporter_user_idx').on(table.reporterUserId),
        check('signal_proposals_areas_nonempty', sql`cardinality(${table.areas}) > 0`),
        check('signal_proposals_cross_cutting_exclusive', sql`NOT ('cross-cutting' = ANY(${table.areas})) OR cardinality(${table.areas}) = 1`),
        check(
            'signal_proposals_status_valid',
            inArray(table.status, [...signalProposalConstraints.status.enum]).inlineParams(),
        ),
        check(
            'signal_proposals_supporting_publications_array',
            sql`${table.supportingPublications} IS NULL OR jsonb_typeof(${table.supportingPublications}) = 'array'`,
        ),
        check(
            'signal_proposals_reporter_object',
            sql`${table.reporter} IS NULL OR jsonb_typeof(${table.reporter}) = 'object'`,
        ),
        check(
            'signal_proposals_source_valid',
            inArray(table.source, [...signalProposalConstraints.source.enum]).inlineParams(),
        ),
        check(
            'signal_proposals_languages_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.languages})) OR ${table.languages} = ARRAY['agnostic']::text[]`,
        ),
        check(
            'signal_proposals_frameworks_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.frameworks})) OR ${table.frameworks} = ARRAY['agnostic']::text[]`,
        ),
        check(
            'signal_proposals_architecture_styles_agnostic_exclusive',
            sql`NOT ('agnostic' = ANY(${table.architectureStyles})) OR ${table.architectureStyles} = ARRAY['agnostic']::text[]`,
        ),
        check(
            'signal_proposals_review_consistent',
            sql`
            (${table.status} = 'pending' AND ${table.reviewedAt} IS NULL AND ${table.approvedSignalId} IS NULL)
            OR (${table.status} = 'approved' AND ${table.reviewedAt} IS NOT NULL AND ${table.approvedSignalId} IS NOT NULL)
            OR (${table.status} = 'rejected' AND ${table.reviewedAt} IS NOT NULL AND ${table.approvedSignalId} IS NULL)
        `,
        ),
    ],
);

export type SignalProposal_Select = typeof SignalProposals_Table.$inferSelect;
export type SignalProposal_Insert = typeof SignalProposals_Table.$inferInsert;
