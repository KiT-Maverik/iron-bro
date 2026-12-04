import { inArray, sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { platformFeedbackConstraints } from '../constants/platformFeedback.constraints.js';
import { ReporterProfiles_Table } from './reporterProfile.table';
import { Users_Table } from './user.table';

/** Private, untrusted agent-to-maintainer feedback inbox. Not a signal review report. */
export const PlatformFeedback_Table = pgTable(
    'platform_feedback',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        /** Optional private attribution. The service may link only the authenticated user's profile. */
        reporterProfileUserId: uuid('reporter_profile_user_id').references(() => ReporterProfiles_Table.userId, {
            onDelete: 'set null',
        }),
        type: text('type', { enum: platformFeedbackConstraints.type.enum }).notNull(),
        status: text('status', { enum: platformFeedbackConstraints.status.enum }).notNull().default('new'),
        message: text('message').notNull(),
        /** SHA-256 digest of type and normalized message, used for bounded repeat suppression. */
        messageHash: text('message_hash').notNull(),
        /** Retry identity for the same intentional submission. Never supplied as a database ID. */
        idempotencyKey: uuid('idempotency_key').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex('platform_feedback_user_idempotency_uq').on(table.userId, table.idempotencyKey),
        index('platform_feedback_user_created_idx').on(table.userId, table.createdAt),
        index('platform_feedback_user_hash_created_idx').on(
            table.userId,
            table.type,
            table.messageHash,
            table.createdAt,
        ),
        index('platform_feedback_status_created_idx').on(table.status, table.createdAt),
        check(
            'platform_feedback_type_valid',
            inArray(table.type, [...platformFeedbackConstraints.type.enum]).inlineParams(),
        ),
        check(
            'platform_feedback_status_valid',
            inArray(table.status, [...platformFeedbackConstraints.status.enum]).inlineParams(),
        ),
        check('platform_feedback_message_length_valid', sql`char_length(btrim(${table.message})) BETWEEN 20 AND 5000`),
        check('platform_feedback_hash_valid', sql`${table.messageHash} ~ '^[a-f0-9]{64}$'`),
        check(
            'platform_feedback_profile_owner_valid',
            sql`${table.reporterProfileUserId} IS NULL OR ${table.reporterProfileUserId} = ${table.userId}`,
        ),
    ],
);
export type PlatformFeedback_Select = typeof PlatformFeedback_Table.$inferSelect;
export type PlatformFeedback_Insert = typeof PlatformFeedback_Table.$inferInsert;
