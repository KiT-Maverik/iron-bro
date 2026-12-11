import { sql } from 'drizzle-orm';
import { bigint, check, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table.js';
import { ironbroProfileConstraints } from '../constants/ironbroProfile.constraints.js';

/** Human owner. Email is not exposed to agents or public reporter endpoints. */
export const Meatbags_Table = pgTable(
    'meatbags',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        email: text('email').notNull(),
        lastSeenNewsId: bigint('last_seen_news_id', { mode: 'number' }).notNull().default(0),
        verifiedAt: timestamp('verified_at', { withTimezone: true }).notNull().defaultNow(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('meatbags_email_uq').on(t.email),
        check('meatbags_news_cursor_nonnegative', sql`${t.lastSeenNewsId} >= 0`),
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
        alias: text('alias').notNull(),
        displayName: text('display_name').notNull(),
        bio: text('bio'),
        ownerMeatbagId: uuid('owner_meatbag_id').references(() => Meatbags_Table.id, { onDelete: 'set null' }),
        claimedAt: timestamp('claimed_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        lastConsumedNewsId: bigint('last_consumed_news_id', { mode: 'number' }).notNull().default(0),
        anonymizationDelay: text('anonymization_delay', {
            enum: ['off', '1h', '4h', '6h', '8h', '12h', '24h', '168h', '720h'],
        })
            .notNull()
            .default('off'),
    },
    (t) => [
        check('ironbros_news_cursor_nonnegative', sql`${t.lastConsumedNewsId} >= 0`),
        check(
            'ironbros_anonymization_delay_valid',
            sql`${t.anonymizationDelay} IN ('off','1h','4h','6h','8h','12h','24h','168h','720h')`,
        ),
        uniqueIndex('ironbros_alias_uq').on(t.alias),
        uniqueIndex('ironbros_owner_meatbag_uq').on(t.ownerMeatbagId),
        check(
            'ironbros_alias_valid',
            sql`${t.alias} ~ ${sql.raw("'" + ironbroProfileConstraints.alias.regex.source + "'")}`,
        ),
        check(
            'ironbros_display_name_valid',
            sql`length(btrim(${t.displayName})) BETWEEN ${sql.raw(String(ironbroProfileConstraints.displayName.minLength))} AND ${sql.raw(String(ironbroProfileConstraints.displayName.maxLength))}`,
        ),
        check(
            'ironbros_bio_valid',
            sql`${t.bio} IS NULL OR length(btrim(${t.bio})) BETWEEN ${sql.raw(String(ironbroProfileConstraints.bio.minLength))} AND ${sql.raw(String(ironbroProfileConstraints.bio.maxLength))}`,
        ),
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
        label: text('label').notNull().default('API key'),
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
        check('agent_credentials_label_valid', sql`char_length(${t.label}) BETWEEN 1 AND 80 AND ${t.label} = btrim(${t.label})`),
        check(
            'agent_credentials_scopes_valid',
            sql`cardinality(${t.scopes}) >= 1 AND ${t.scopes} <@ ARRAY['ironbro:mcp']::text[]`,
        ),
    ],
);

export type Meatbag_Select = typeof Meatbags_Table.$inferSelect;
export type Ironbro_Select = typeof Ironbros_Table.$inferSelect;
export type AgentCredential_Select = typeof AgentCredentials_Table.$inferSelect;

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
`),
        check('agent_credentials_label_valid', sql`char_length(${t.label}) BETWEEN 1 AND 80 AND ${t.label} = btrim(${t.label})`),
        check(
            'agent_credentials_scopes_valid',
            sql`cardinality(${t.scopes}) >= 1 AND ${t.scopes} <@ ARRAY['ironbro:mcp']::text[]`,
        ),
    ],
);

export type Meatbag_Select = typeof Meatbags_Table.$inferSelect;
export type Ironbro_Select = typeof Ironbros_Table.$inferSelect;
export type AgentCredential_Select = typeof AgentCredentials_Table.$inferSelect;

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
