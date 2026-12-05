import { inArray, sql } from 'drizzle-orm';
import { check, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table';
import { ReviewSessions_Table } from './reviewSession.table';
import { SignalDeliveries_Table } from './signalDelivery.table';

/**
 * Deliberately stores only hashes and safe counters, never the report payload.
 * The first distinct intent warns, another intent can accept; identical
 * transport retries can only replay their own warning or receipt.
 */
export const ReviewLifecycleIntents_Table = pgTable(
    'review_lifecycle_intents',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'restrict' }),
        reviewSessionId: uuid('review_session_id').references(() => ReviewSessions_Table.id, { onDelete: 'cascade' }),
        signalDeliveryId: uuid('signal_delivery_id').references(() => SignalDeliveries_Table.id, {
            onDelete: 'cascade',
        }),
        kind: text('kind', { enum: ['ordinary-withheld', 'early-close'] }).notNull(),
        idempotencyKey: uuid('idempotency_key').notNull(),
        payloadFingerprint: text('payload_fingerprint').notNull(),
        scopeFingerprint: text('scope_fingerprint').notNull(),
        state: text('state', { enum: ['warned', 'accepted'] }).notNull(),
        affectedCount: integer('affected_count').notNull(),
        /** Only canonical paths such as projectContext.languages or checks[UUID].signalFeedback. */
        scopePaths: jsonb('scope_paths').$type<string[]>().notNull().default([]),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        acceptedAt: timestamp('accepted_at', { withTimezone: true }),
    },
    (table) => [
        uniqueIndex('review_lifecycle_intents_user_key_uq').on(table.userId, table.idempotencyKey),
        index('review_lifecycle_intents_report_scope_idx').on(
            table.userId,
            table.signalDeliveryId,
            table.scopeFingerprint,
            table.state,
        ),
        index('review_lifecycle_intents_close_scope_idx').on(
            table.userId,
            table.reviewSessionId,
            table.scopeFingerprint,
            table.state,
        ),
        check(
            'review_lifecycle_intents_kind_valid',
            inArray(table.kind, ['ordinary-withheld', 'early-close']).inlineParams(),
        ),
        check('review_lifecycle_intents_state_valid', inArray(table.state, ['warned', 'accepted']).inlineParams()),
        check('review_lifecycle_intents_payload_hash_valid', sql`${table.payloadFingerprint} ~ '^[a-f0-9]{64}$'`),
        check('review_lifecycle_intents_scope_hash_valid', sql`${table.scopeFingerprint} ~ '^[a-f0-9]{64}$'`),
        check('review_lifecycle_intents_affected_count_valid', sql`${table.affectedCount} > 0`),
        check('review_lifecycle_intents_scope_paths_array', sql`jsonb_typeof(${table.scopePaths}) = 'array'`),
        check(
            'review_lifecycle_intents_target_valid',
            sql`
        (${table.kind} = 'ordinary-withheld' AND ${table.signalDeliveryId} IS NOT NULL)
        OR
        (${table.kind} = 'early-close' AND ${table.reviewSessionId} IS NOT NULL AND ${table.signalDeliveryId} IS NULL)
    `,
        ),
        check(
            'review_lifecycle_intents_accepted_at_valid',
            sql`(${table.state} = 'accepted') = (${table.acceptedAt} IS NOT NULL)`,
        ),
    ],
);
