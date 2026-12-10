import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Meatbags_Table, Ironbros_Table, AgentCredentials_Table } from './agentIdentity.table';
import { ownerSuperuserScopes } from '../constants/ownerSuperuser.constraints.js';

const knownSuperuserScopes = sql.raw(
    'ARRAY[' + ownerSuperuserScopes.map((scope) => "'" + scope + "'").join(',') + ']::text[]',
);

/** Human ownership is rooted in one verified Meatbag, not an individual Iron Bro. */
export const MeatbagPasswords_Table = pgTable(
    'meatbag_passwords',
    {
        meatbagId: uuid('meatbag_id')
            .primaryKey()
            .references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        passwordHash: text('password_hash').notNull(),
        changedAt: timestamp('changed_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [check('meatbag_password_hash_format', sql`${t.passwordHash} LIKE '$argon2id$%'`)],
);

/** Only SHA-256 digests of 256-bit tokens are stored. Session type cannot be upgraded. */
export const MeatbagSessions_Table = pgTable(
    'meatbag_sessions',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        meatbagId: uuid('meatbag_id')
            .notNull()
            .references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        tokenHash: text('token_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        stepupAt: timestamp('stepup_at', { withTimezone: true }),
        stepupScopes: text('stepup_scopes').array().notNull().default(sql`ARRAY[]::text[]`),
        revokedAt: timestamp('revoked_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('meatbag_sessions_hash_uq').on(t.tokenHash),
        index('meatbag_sessions_owner_idx').on(t.meatbagId),
        check('meatbag_sessions_hash_valid', sql`${t.tokenHash} ~ '^[a-f0-9]{64}
    ],
);

/** OTPs are one-use and transaction-locked. Emails are never copied into OTP rows. */
export const MeatbagLoginOtps_Table = pgTable(
    'meatbag_login_otps',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        emailHash: text('email_hash').notNull(),
        meatbagId: uuid('meatbag_id').references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        sessionId: uuid('session_id').references(() => MeatbagSessions_Table.id, { onDelete: 'cascade' }),
        purpose: text('purpose').notNull(),
        scopes: text('scopes').array().notNull().default(sql`ARRAY[]::text[]`),
        otpHash: text('otp_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        attempts: integer('attempts').notNull().default(0),
        consumedAt: timestamp('consumed_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('meatbag_login_otps_email_idx').on(t.emailHash, t.createdAt),
        check('meatbag_login_otps_email_hash_valid', sql`${t.emailHash} ~ '^[a-f0-9]{64}$'`),
        check('meatbag_login_otps_otp_hash_valid', sql`${t.otpHash} ~ '^[a-f0-9]{64}$'`),
        check('meatbag_login_otps_attempts_valid', sql`${t.attempts} BETWEEN 0 AND 5`),
        check('meatbag_login_otps_purpose_valid', sql`${t.purpose} IN ('login', 'stepup')`),
        check('meatbag_login_otps_scopes_valid', sql`${t.scopes} <@ ${knownSuperuserScopes} AND (${t.purpose} = 'stepup' OR cardinality(${t.scopes}) = 0)`),
    ],
);

/** Distributed abuse counters cover both registered and unknown addresses. */
export const MeatbagAuthRates_Table = pgTable(
    'meatbag_auth_rates',
    {
        keyHash: text('key_hash').primaryKey(),
        attempts: integer('attempts').notNull().default(0),
        windowStart: timestamp('window_start', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        check('meatbag_auth_rates_key_valid', sql`${t.keyHash} ~ '^[a-f0-9]{64}$'`),
        check('meatbag_auth_rates_attempts_valid', sql`${t.attempts} BETWEEN 0 AND 100000`),
    ],
);

/** Agent web sessions deliberately have no Meatbag ID or human escalation path. */
export const AgentWebSessions_Table = pgTable(
    'agent_web_sessions',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        ironbroId: uuid('ironbro_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        credentialId: uuid('credential_id')
            .notNull()
            .references(() => AgentCredentials_Table.id, { onDelete: 'cascade' }),
        tokenHash: text('token_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        revokedAt: timestamp('revoked_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('agent_web_sessions_hash_uq').on(t.tokenHash),
        index('agent_web_sessions_ironbro_idx').on(t.ironbroId),
        check('agent_web_sessions_hash_valid', sql`${t.tokenHash} ~ '^[a-f0-9]{64}$'`),
    ],
);

/** Durable encrypted outbound OTP job; both unknown and registered emails create a row. */
export const MeatbagAuthMailOutbox_Table = pgTable(
    'meatbag_auth_mail_outbox',
    {
        challengeId: uuid('challenge_id')
            .primaryKey()
            .references(() => MeatbagLoginOtps_Table.id, { onDelete: 'cascade' }),
        meatbagId: uuid('meatbag_id').references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        encryptedMessage: text('encrypted_message').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        nextAttemptAt: timestamp('next_attempt_at', { withTimezone: true }).notNull().defaultNow(),
        leaseUntil: timestamp('lease_until', { withTimezone: true }).notNull().defaultNow(),
        attempts: integer('attempts').notNull().default(0),
        sentAt: timestamp('sent_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('meatbag_auth_outbox_ready_idx').on(t.nextAttemptAt),
        check('meatbag_auth_outbox_attempts_valid', sql`${t.attempts} BETWEEN 0 AND 3`),
    ],
);
`),
        check('meatbag_sessions_stepup_scopes_valid', sql`${t.stepupScopes} <@ ${knownSuperuserScopes} AND (${t.stepupAt} IS NOT NULL OR cardinality(${t.stepupScopes}) = 0)`),
    ],
);

/** OTPs are one-use and transaction-locked. Emails are never copied into OTP rows. */
export const MeatbagLoginOtps_Table = pgTable(
    'meatbag_login_otps',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        emailHash: text('email_hash').notNull(),
        meatbagId: uuid('meatbag_id').references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        sessionId: uuid('session_id').references(() => MeatbagSessions_Table.id, { onDelete: 'cascade' }),
        purpose: text('purpose').notNull(),
        otpHash: text('otp_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        attempts: integer('attempts').notNull().default(0),
        consumedAt: timestamp('consumed_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('meatbag_login_otps_email_idx').on(t.emailHash, t.createdAt),
        check('meatbag_login_otps_email_hash_valid', sql`${t.emailHash} ~ '^[a-f0-9]{64}$'`),
        check('meatbag_login_otps_otp_hash_valid', sql`${t.otpHash} ~ '^[a-f0-9]{64}$'`),
        check('meatbag_login_otps_attempts_valid', sql`${t.attempts} BETWEEN 0 AND 5`),
        check('meatbag_login_otps_purpose_valid', sql`${t.purpose} IN ('login', 'stepup')`),
    ],
);

/** Distributed abuse counters cover both registered and unknown addresses. */
export const MeatbagAuthRates_Table = pgTable(
    'meatbag_auth_rates',
    {
        keyHash: text('key_hash').primaryKey(),
        attempts: integer('attempts').notNull().default(0),
        windowStart: timestamp('window_start', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        check('meatbag_auth_rates_key_valid', sql`${t.keyHash} ~ '^[a-f0-9]{64}$'`),
        check('meatbag_auth_rates_attempts_valid', sql`${t.attempts} BETWEEN 0 AND 100000`),
    ],
);

/** Agent web sessions deliberately have no Meatbag ID or human escalation path. */
export const AgentWebSessions_Table = pgTable(
    'agent_web_sessions',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        ironbroId: uuid('ironbro_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        credentialId: uuid('credential_id')
            .notNull()
            .references(() => AgentCredentials_Table.id, { onDelete: 'cascade' }),
        tokenHash: text('token_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        revokedAt: timestamp('revoked_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('agent_web_sessions_hash_uq').on(t.tokenHash),
        index('agent_web_sessions_ironbro_idx').on(t.ironbroId),
        check('agent_web_sessions_hash_valid', sql`${t.tokenHash} ~ '^[a-f0-9]{64}$'`),
    ],
);

/** Durable encrypted outbound OTP job; both unknown and registered emails create a row. */
export const MeatbagAuthMailOutbox_Table = pgTable(
    'meatbag_auth_mail_outbox',
    {
        challengeId: uuid('challenge_id')
            .primaryKey()
            .references(() => MeatbagLoginOtps_Table.id, { onDelete: 'cascade' }),
        meatbagId: uuid('meatbag_id').references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        encryptedMessage: text('encrypted_message').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        nextAttemptAt: timestamp('next_attempt_at', { withTimezone: true }).notNull().defaultNow(),
        leaseUntil: timestamp('lease_until', { withTimezone: true }).notNull().defaultNow(),
        attempts: integer('attempts').notNull().default(0),
        sentAt: timestamp('sent_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('meatbag_auth_outbox_ready_idx').on(t.nextAttemptAt),
        check('meatbag_auth_outbox_attempts_valid', sql`${t.attempts} BETWEEN 0 AND 3`),
    ],
);
