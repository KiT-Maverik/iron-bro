import { sql } from 'drizzle-orm';
import {
    check,
    date,
    index,
    integer,
    pgTable,
    primaryKey,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from 'drizzle-orm/pg-core';

/**
 * Provisional registration only. No users/ironbros row exists until activation.
 * The UUID locates a record; only the independent, hashed capability authorizes it.
 * Candidate email is AEAD-encrypted and never included in public/status projections.
 */
export const RegistrationDrafts_Table = pgTable(
    'registration_drafts',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        accessHash: text('access_hash').notNull(),
        source: text('source').$type<'web' | 'mcp'>().notNull(),
        username: text('username').notNull(),
        displayName: text('display_name').notNull(),
        bio: text('bio'),
        emailCiphertext: text('email_ciphertext'),
        emailLookupHash: text('email_lookup_hash'),
        otpHash: text('otp_hash'),
        otpExpiresAt: timestamp('otp_expires_at', { withTimezone: true }),
        otpAttempts: integer('otp_attempts').notNull().default(0),
        emailSendCount: integer('email_send_count').notNull().default(0),
        emailLastAttemptAt: timestamp('email_last_attempt_at', { withTimezone: true }),
        emailStartedAt: timestamp('email_started_at', { withTimezone: true }),
        emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
        xStartedAt: timestamp('x_started_at', { withTimezone: true }),
        xVerifiedAt: timestamp('x_verified_at', { withTimezone: true }),
        xPostId: text('x_post_id'),
        xAuthorId: text('x_author_id'),
        xAttempts: integer('x_attempts').notNull().default(0),
        xReservedPostId: text('x_reserved_post_id'),
        xReservedUntil: timestamp('x_reserved_until', { withTimezone: true }),
        activatedUserId: uuid('activated_user_id'),
        activatedMeatbagId: uuid('activated_meatbag_id'),
        completedAt: timestamp('completed_at', { withTimezone: true }),
        activationEnvelope: text('activation_envelope'),
        deliveryExpiresAt: timestamp('delivery_expires_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    },
    (t) => [
        uniqueIndex('registration_drafts_access_hash_uq').on(t.accessHash),
        index('registration_drafts_expiry_idx').on(t.expiresAt),
        index('registration_drafts_delivery_expiry_idx').on(t.deliveryExpiresAt),
        check('registration_drafts_source_valid', sql`${t.source} IN ('web', 'mcp')`),
        check('registration_drafts_username_valid', sql`${t.username} ~ '^[a-z][a-z0-9-]{2,63}$'`),
        check('registration_drafts_display_valid', sql`length(btrim(${t.displayName})) BETWEEN 2 AND 64`),
        check('registration_drafts_access_hash_valid', sql`${t.accessHash} ~ '^[a-f0-9]{64}$'`),
        check(
            'registration_drafts_email_attempts_valid',
            sql`${t.otpAttempts} BETWEEN 0 AND 5 AND ${t.emailSendCount} BETWEEN 0 AND 7`,
        ),
        check('registration_drafts_x_attempts_valid', sql`${t.xAttempts} BETWEEN 0 AND 5`),
        check(
            'registration_drafts_x_requires_email',
            sql`${t.xVerifiedAt} IS NULL OR ${t.emailVerifiedAt} IS NOT NULL`,
        ),
        check(
            'registration_drafts_completed_requires_x',
            sql`${t.completedAt} IS NULL OR ${t.xVerifiedAt} IS NOT NULL`,
        ),
        check(
            'registration_drafts_delivery_valid',
            sql`${t.activationEnvelope} IS NULL OR (${t.completedAt} IS NOT NULL AND ${t.deliveryExpiresAt} IS NOT NULL)`,
        ),
        check('registration_drafts_ttl_valid', sql`${t.expiresAt} = ${t.createdAt} + interval '1 hour'`),
    ],
);

/** Retained after deleting the draft: prevents reusing a paid verification post. */
export const RegistrationUsedXPosts_Table = pgTable('registration_used_x_posts', {
    postId: text('post_id').primaryKey(),
    verifiedAt: timestamp('verified_at', { withTimezone: true }).notNull().defaultNow(),
});

/** Non-identifying, monotonically increasing, day/source step counters. */
export const RegistrationFunnelDaily_Table = pgTable(
    'registration_funnel_daily',
    {
        day: date('day', { mode: 'string' }).notNull(),
        source: text('source').$type<'web' | 'mcp'>().notNull(),
        started: integer('started').notNull().default(0),
        emailVerified: integer('email_verified').notNull().default(0),
        xVerified: integer('x_verified').notNull().default(0),
        completed: integer('completed').notNull().default(0),
        xLookups: integer('x_lookups').notNull().default(0),
        expired: integer('expired').notNull().default(0),
    },
    (t) => [
        primaryKey({ columns: [t.day, t.source], name: 'registration_funnel_daily_pk' }),
        check('registration_funnel_daily_source_valid', sql`${t.source} IN ('web', 'mcp')`),
        check(
            'registration_funnel_daily_nonnegative',
            sql`${t.started} >= 0 AND ${t.emailVerified} >= 0 AND ${t.xVerified} >= 0 AND ${t.completed} >= 0 AND ${t.expired} >= 0 AND ${t.xLookups} >= 0`,
        ),
    ],
);
/**
 * Persisted operation receipts. Only HMAC digests are indexed; responses with
 * capabilities/OTP proofs are sealed and removed with the registration draft.
 */
export const RegistrationActions_Table = pgTable(
    'registration_actions',
    {
        keyHash: text('key_hash').primaryKey(),
        operation: text('operation').notNull(),
        payloadHash: text('payload_hash').notNull(),
        draftId: uuid('draft_id'),
        state: text('state').$type<'pending' | 'completed'>().notNull(),
        resultCiphertext: text('result_ciphertext'),
        resultErrorCode: text('result_error_code'),
        resultErrorStatus: integer('result_error_status'),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    },
    (t) => [
        index('registration_actions_draft_idx').on(t.draftId),
        index('registration_actions_expiry_idx').on(t.expiresAt),
        check('registration_actions_key_hash_valid', sql`${t.keyHash} ~ '^[a-f0-9]{64}
        check('registration_actions_payload_hash_valid', sql`${t.payloadHash} ~ '^[a-f0-9]{64}
        check('registration_actions_state_valid', sql`${t.state} IN ('pending','completed')`),
    ],
);

export type RegistrationDraft_Select = typeof RegistrationDrafts_Table.$inferSelect;
`),
        check(
            'registration_actions_payload_hash_valid',
            sql`${t.payloadHash} ~ '^[a-f0-9]{64}$'`,
        ),
        check('registration_actions_state_valid', sql`${t.state} IN ('pending','completed')`),
    ],
);

export type RegistrationDraft_Select = typeof RegistrationDrafts_Table.$inferSelect;
`),
        check('registration_actions_state_valid', sql`${t.state} IN ('pending','completed')`),
    ],
);

export type RegistrationDraft_Select = typeof RegistrationDrafts_Table.$inferSelect;
`),
        check(
            'registration_actions_payload_hash_valid',
            sql`${t.payloadHash} ~ '^[a-f0-9]{64}$'`,
        ),
        check('registration_actions_state_valid', sql`${t.state} IN ('pending','completed')`),
    ],
);

export type RegistrationDraft_Select = typeof RegistrationDrafts_Table.$inferSelect;
