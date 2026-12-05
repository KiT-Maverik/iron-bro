import type { PublicationInput } from '../schemas/publication.schema.js';
import { inArray, sql } from 'drizzle-orm';
import { check, index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table.js';
import { ReporterProfiles_Table } from './reporterProfile.table.js';
import { Signals_Table } from './signal.table.js';
import { SignalProposals_Table } from './signalProposal.table.js';

/** Editorial queue for new citations, separate from the canonical publication and relation tables. */
export const SignalPublicationProposals_Table = pgTable(
    'signal_publication_proposals',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        /** Private submitter identity is stored independently of public credit consent. */
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        reporterProfileUserId: uuid('reporter_profile_user_id').references(() => ReporterProfiles_Table.userId, {
            onDelete: 'set null',
        }),
        signalId: uuid('signal_id').references(() => Signals_Table.id, { onDelete: 'restrict' }),
        signalProposalId: uuid('signal_proposal_id').references(() => SignalProposals_Table.id, {
            onDelete: 'restrict',
        }),
        publication: jsonb('publication').$type<PublicationInput>().notNull(),
        relevance: text('relevance').notNull(),
        locator: text('locator'),
        status: text('status', { enum: ['pending', 'approved', 'rejected'] })
            .notNull()
            .default('pending'),
        idempotencyKey: uuid('idempotency_key').notNull(),
        payloadHash: text('payload_hash').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    },
    (t) => [
        uniqueIndex('signal_pub_proposals_user_retry_uq').on(t.userId, t.idempotencyKey),
        index('signal_pub_proposals_status_created_idx').on(t.status, t.createdAt),
        index('signal_pub_proposals_signal_idx').on(t.signalId),
        index('signal_pub_proposals_proposal_idx').on(t.signalProposalId),
        index('signal_pub_proposals_user_created_idx').on(t.userId, t.createdAt),
        check(
            'signal_pub_proposals_exactly_one_target',
            sql`(${t.signalId} IS NULL) <> (${t.signalProposalId} IS NULL)`,
        ),
        check(
            'signal_pub_proposals_status_valid',
            inArray(t.status, ['pending', 'approved', 'rejected']).inlineParams(),
        ),
        check(
            'signal_pub_proposals_review_consistent',
            sql`(${t.status} = 'pending' AND ${t.reviewedAt} IS NULL) OR (${t.status} <> 'pending' AND ${t.reviewedAt} IS NOT NULL)`,
        ),
        check('signal_pub_proposals_pub_object', sql`jsonb_typeof(${t.publication}) = 'object'`),
        check('signal_pub_proposals_relevance_valid', sql`char_length(btrim(${t.relevance})) BETWEEN 20 AND 3000`),
        check(
            'signal_pub_proposals_locator_valid',
            sql`${t.locator} IS NULL OR char_length(btrim(${t.locator})) BETWEEN 1 AND 500`,
        ),
        check('signal_pub_proposals_hash_valid', sql`${t.payloadHash} ~ '^[a-f0-9]{64}$'`),
        check(
            'signal_pub_proposals_credit_owner',
            sql`${t.reporterProfileUserId} IS NULL OR ${t.reporterProfileUserId} = ${t.userId}`,
        ),
    ],
);
export type SignalPublicationProposal_Select = typeof SignalPublicationProposals_Table.$inferSelect;
