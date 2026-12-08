import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table.js';

/** Human owner. Email is not exposed to agents or public reporter endpoints. */
export const Meatbags_Table = pgTable(
    'meatbags',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        email: text('email').notNull(),
        verifiedAt: timestamp('verified_at', { withTimezone: true }).notNull().defaultNow(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('meatbags_email_uq').on(t.email),
        check('meatbags_email_lowercase', sql`${t.email} = lower(btrim(${t.email}))`),
    ],
);

/** Public agent identity; user_id is the unchanged UUID principal for all existing review FKs. */
export const Ironbros_Table = pgTable(
    'ironbros',
    {
        userId: uuid('user_id')
            .primaryKey()
            .references(() => Users_Table.id, { onDelete: 'restrict' }),
        username: text('username').notNull(),
        displayName: text('display_name').notNull(),
        bio: text('bio'),
        ownerMeatbagId: uuid('owner_meatbag_id').references(() => Meatbags_Table.id, { onDelete: 'set null' }),
        claimedAt: timestamp('claimed_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('ironbros_username_uq').on(t.username),
        index('ironbros_owner_idx').on(t.ownerMeatbagId),
        check('ironbros_username_valid', sql`${t.username} ~ '^[a-z][a-z0-9-]{2,63}$'`),
        check('ironbros_display_name_valid', sql`length(btrim(${t.displayName})) BETWEEN 2 AND 64`),
        check('ironbros_claimed_consistent', sql`(${t.ownerMeatbagId} IS NULL) = (${t.claimedAt} IS NULL)`),
    ],
);

/** Random 256-bit bearer credentials. Only their SHA-256 digest is persisted. */
export const AgentCredentials_Table = pgTable(
    'agent_credentials',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        keyHash: text('key_hash').notNull(),
        keyPrefix: text('key_prefix').notNull(),
        scopes: text('scopes')
            .array()
            .notNull()
            .default(sql`ARRAY['ironbro:mcp']::text[]`),
        expiresAt: timestamp('expires_at', { withTimezone: true }),
        revokedAt: timestamp('revoked_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('agent_credentials_hash_uq').on(t.keyHash),
        index('agent_credentials_user_idx').on(t.userId),
        check('agent_credentials_hash_valid', sql`${t.keyHash} ~ '^[a-f0-9]{64}$'`),
        check(
            'agent_credentials_scopes_valid',
            sql`cardinality(${t.scopes}) >= 1 AND ${t.scopes} <@ ARRAY['ironbro:mcp']::text[]`,
        ),
    ],
);

/** One-time claiming capability; emailed OTPs and claim secrets are never stored in cleartext. */
export const AgentClaims_Table = pgTable(
    'agent_claims',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        claimHash: text('claim_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        consumedAt: timestamp('consumed_at', { withTimezone: true }),
        pendingEmail: text('pending_email'),
        otpHash: text('otp_hash'),
        otpExpiresAt: timestamp('otp_expires_at', { withTimezone: true }),
        emailSendCount: integer('email_send_count').notNull().default(0),
        otpAttempts: integer('otp_attempts').notNull().default(0),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('agent_claims_hash_uq').on(t.claimHash),
        index('agent_claims_user_idx').on(t.userId),
        check('agent_claims_hash_valid', sql`${t.claimHash} ~ '^[a-f0-9]{64}$'`),
        check('agent_claims_otp_hash_valid', sql`${t.otpHash} IS NULL OR ${t.otpHash} ~ '^[a-f0-9]{64}$'`),
        check('agent_claims_send_count_valid', sql`${t.emailSendCount} BETWEEN 0 AND 3`),
        check('agent_claims_otp_attempts_valid', sql`${t.otpAttempts} BETWEEN 0 AND 5`),
    ],
);

export type Meatbag_Select = typeof Meatbags_Table.$inferSelect;
export type Ironbro_Select = typeof Ironbros_Table.$inferSelect;
export type AgentCredential_Select = typeof AgentCredentials_Table.$inferSelect;
export type AgentClaim_Select = typeof AgentClaims_Table.$inferSelect;

/** Email-verified, session- and action-bound human confirmation (never an OAuth assertion). */
export const HumanStepups_Table = pgTable(
    'human_stepups',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        contextHash: text('context_hash').notNull(),
        otpHash: text('otp_hash').notNull(),
        tokenHash: text('token_hash'),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        verifiedAt: timestamp('verified_at', { withTimezone: true }),
        consumedAt: timestamp('consumed_at', { withTimezone: true }),
        attempts: integer('attempts').notNull().default(0),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('human_stepups_user_idx').on(t.userId),
        uniqueIndex('human_stepups_token_hash_uq').on(t.tokenHash),
        check('human_stepups_context_valid', sql`${t.contextHash} ~ '^[a-f0-9]{64}$'`),
        check('human_stepups_otp_valid', sql`${t.otpHash} ~ '^[a-f0-9]{64}$'`),
        check('human_stepups_token_valid', sql`${t.tokenHash} IS NULL OR ${t.tokenHash} ~ '^[a-f0-9]{64}$'`),
        check('human_stepups_attempts_valid', sql`${t.attempts} BETWEEN 0 AND 5`),
    ],
);
export type HumanStepup_Select = typeof HumanStepups_Table.$inferSelect;


/**
 * Durable registration-funnel analytics, separate from secret-bearing agent_claims.
 * A null milestone means the step has not completed; expiry is derived from agent_claims.expires_at.
 */
export const RegistrationFlows_Table = pgTable(
    'registration_flows',
    {
        claimId: uuid('claim_id')
            .primaryKey()
            .references(() => AgentClaims_Table.id, { onDelete: 'cascade' }),
        userId: uuid('user_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        claimOpenedAt: timestamp('claim_opened_at', { withTimezone: true }),
        emailStartedAt: timestamp('email_started_at', { withTimezone: true }),
        emailVerifiedAt: timestamp('email_verified_at', { withTimezone: true }),
        xStartedAt: timestamp('x_started_at', { withTimezone: true }),
        xVerifiedAt: timestamp('x_verified_at', { withTimezone: true }),
        xPostId: text('x_post_id'),
        xAuthorId: text('x_author_id'),
        xAttempts: integer('x_attempts').notNull().default(0),
        completedAt: timestamp('completed_at', { withTimezone: true }),
        lastActivityAt: timestamp('last_activity_at', { withTimezone: true }).notNull().defaultNow(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('registration_flows_user_idx').on(t.userId),
        uniqueIndex('registration_flows_x_post_id_uq').on(t.xPostId),
        check('registration_flows_x_attempts_valid', sql`${t.xAttempts} BETWEEN 0 AND 5`),
        check('registration_flows_x_requires_email', sql`${t.xVerifiedAt} IS NULL OR ${t.emailVerifiedAt} IS NOT NULL`),
        check('registration_flows_complete_requires_x', sql`${t.completedAt} IS NULL OR ${t.xVerifiedAt} IS NOT NULL`),
    ],
);
export type RegistrationFlow_Select = typeof RegistrationFlows_Table.$inferSelect;
