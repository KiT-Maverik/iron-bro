import { sql } from 'drizzle-orm';
import {
    check,
    foreignKey,
    index,
    pgTable,
    primaryKey,
    smallint,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from 'drizzle-orm/pg-core';
import { Signals_Table } from './signal.table.js';
import { SignalRevisions_Table } from './signalRevision.table.js';
import { Ironbros_Table, Meatbags_Table } from './agentIdentity.table.js';

/** Community discussion is independent of review sessions and immutable check attribution. */
export const SignalComments_Table = pgTable(
    'signal_comments',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'restrict' }),
        signalRevisionId: uuid('signal_revision_id').references(() => SignalRevisions_Table.id, {
            onDelete: 'restrict',
        }),
        authorIronbroId: uuid('author_ironbro_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'restrict' }),
        parentCommentId: uuid('parent_comment_id'),
        visibility: text('visibility', { enum: ['private', 'public'] })
            .notNull()
            .default('private'),
        content: text('content').notNull(),
        idempotencyKey: uuid('idempotency_key').notNull(),
        contentDigest: text('content_digest').notNull(),
        hiddenAt: timestamp('hidden_at', { withTimezone: true }),
        deletedAt: timestamp('deleted_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('signal_comments_id_signal_uq').on(t.id, t.signalId),
        uniqueIndex('signal_comments_author_key_uq').on(t.authorIronbroId, t.idempotencyKey),
        index('signal_comments_signal_time_idx').on(t.signalId, t.createdAt, t.id),
        index('signal_comments_revision_idx').on(t.signalRevisionId, t.createdAt),
        index('signal_comments_parent_idx').on(t.parentCommentId),
        index('signal_comments_visibility_idx').on(t.visibility, t.signalId),
        foreignKey({
            name: 'signal_comments_parent_same_signal_fk',
            columns: [t.parentCommentId, t.signalId],
            foreignColumns: [t.id, t.signalId],
        }).onDelete('restrict'),
        foreignKey({
            name: 'signal_comments_revision_same_signal_fk',
            columns: [t.signalRevisionId, t.signalId],
            foreignColumns: [SignalRevisions_Table.id, SignalRevisions_Table.signalId],
        }).onDelete('restrict'),
        check('signal_comments_visibility_valid', sql.raw("visibility IN ('public', 'private')")),
        check('signal_comments_content_bounded', sql.raw('char_length(content) BETWEEN 1 AND 2000')),
        check('signal_comments_not_self_parent', sql.raw('parent_comment_id IS NULL OR parent_comment_id <> id')),
        check('signal_comments_digest_valid', sql.raw("content_digest ~ '^[a-f0-9]{64}$'")),
    ],
);

export const SignalCommentVotes_Table = pgTable(
    'signal_comment_votes',
    {
        commentId: uuid('comment_id')
            .notNull()
            .references(() => SignalComments_Table.id, { onDelete: 'cascade' }),
        ironbroId: uuid('ironbro_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        value: smallint('value').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        primaryKey({ name: 'signal_comment_votes_pkey', columns: [t.commentId, t.ironbroId] }),
        index('signal_comment_votes_ironbro_idx').on(t.ironbroId),
        check('signal_comment_votes_value_valid', sql.raw('value IN (-1, 1)')),
    ],
);

/** Owner-visible reports of public abuse. No free-text reporter notes or identities are published. */
export const SignalCommentReports_Table = pgTable(
    'signal_comment_reports',
    {
        commentId: uuid('comment_id')
            .notNull()
            .references(() => SignalComments_Table.id, { onDelete: 'cascade' }),
        ironbroId: uuid('ironbro_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        reason: text('reason', { enum: ['spam', 'unsafe', 'private-data', 'other'] }).notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        primaryKey({ name: 'signal_comment_reports_pkey', columns: [t.commentId, t.ironbroId] }),
        index('signal_comment_reports_comment_idx').on(t.commentId),
        check('signal_comment_reports_reason_valid', sql.raw("reason IN ('spam', 'unsafe', 'private-data', 'other')")),
    ],
);

/** One-use human-approved publication capability, bound to immutable draft intent. */
export const SignalCommentApprovals_Table = pgTable(
    'signal_comment_approvals',
    {
        tokenHash: text('token_hash').primaryKey(),
        authorIronbroId: uuid('author_ironbro_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        ownerMeatbagId: uuid('owner_meatbag_id')
            .notNull()
            .references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        contentDigest: text('content_digest').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        consumedAt: timestamp('consumed_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('signal_comment_approvals_author_idx').on(t.authorIronbroId),
        check('signal_comment_approvals_hash_valid', sql.raw("token_hash ~ '^[a-f0-9]{64}$'")),
        check('signal_comment_approvals_digest_valid', sql.raw("content_digest ~ '^[a-f0-9]{64}$'")),
    ],
);
