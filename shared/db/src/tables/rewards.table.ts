import { sql } from 'drizzle-orm';
import { boolean, check, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Meatbags_Table } from './agentIdentity.table.js';

/** Rewards belong to verified human owners, not agent-controlled identities. */
export const RewardTasks_Table = pgTable(
    'reward_tasks',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        slug: text('slug').notNull(),
        title: text('title').notNull(),
        description: text('description').notNull(),
        actionUrl: text('action_url'),
        /** NULL = one-time; otherwise cooldown starts when a submission is approved. */
        cooldownSeconds: integer('cooldown_seconds'),
        active: boolean('active').notNull().default(true),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('reward_tasks_slug_uq').on(t.slug),
        check('reward_tasks_cooldown_valid', sql`${t.cooldownSeconds} IS NULL OR ${t.cooldownSeconds} >= 3600`),
    ],
);

export const TaskCompletions_Table = pgTable(
    'task_completions',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        taskId: uuid('task_id')
            .notNull()
            .references(() => RewardTasks_Table.id, { onDelete: 'restrict' }),
        meatbagId: uuid('meatbag_id')
            .notNull()
            .references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        status: text('status', { enum: ['pending', 'approved', 'rejected'] })
            .notNull()
            .default('pending'),
        proof: text('proof'),
        submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
        reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
        reviewedBy: uuid('reviewed_by').references(() => Meatbags_Table.id, { onDelete: 'set null' }),
    },
    (t) => [
        index('task_completions_owner_task_idx').on(t.meatbagId, t.taskId, t.submittedAt),
        index('task_completions_status_idx').on(t.status, t.submittedAt),
        uniqueIndex('task_completions_pending_uq').on(t.meatbagId, t.taskId).where(sql`${t.status} = 'pending'`),
        check('task_completions_status_valid', sql`${t.status} IN ('pending', 'approved', 'rejected')`),
        check('task_completions_proof_length', sql`${t.proof} IS NULL OR length(${t.proof}) <= 2048`),
    ],
);

/** User-owned and single-use; redemption applies an entitlement effect in the same transaction. */
export const RewardCoupons_Table = pgTable(
    'reward_coupons',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        meatbagId: uuid('meatbag_id')
            .notNull()
            .references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        type: text('type', { enum: ['restore_high_ground'] }).notNull(),
        /** Idempotency key for a manually issued coupon; absent for task/code rewards. */
        issueRequestKey: uuid('issue_request_key'),
        taskCompletionId: uuid('task_completion_id').references(() => TaskCompletions_Table.id, {
            onDelete: 'set null',
        }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        redeemedAt: timestamp('redeemed_at', { withTimezone: true }),
    },
    (t) => [
        index('reward_coupons_owner_idx').on(t.meatbagId, t.createdAt),
        uniqueIndex('reward_coupons_completion_uq').on(t.taskCompletionId),
        uniqueIndex('reward_coupons_issue_request_key_uq').on(t.issueRequestKey),
        check('reward_coupons_type_valid', sql`${t.type} = 'restore_high_ground'`),
    ],
);

/** Only an irreversible SHA-256 digest of a random or administrator-chosen code is stored. */
export const RewardCouponCodes_Table = pgTable(
    'reward_coupon_codes',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        codeHash: text('code_hash').notNull(),
        description: text('description').notNull(),
        rewardType: text('reward_type', { enum: ['restore_high_ground'] }).notNull(),
        /** Monotonic lifetime usage; account deletion cannot refill a campaign. */
        redemptionsCount: integer('redemptions_count').notNull().default(0),
        maxRedemptions: integer('max_redemptions'),
        maxPerOwner: integer('max_per_owner'),
        startsAt: timestamp('starts_at', { withTimezone: true }),
        expiresAt: timestamp('expires_at', { withTimezone: true }),
        active: boolean('active').notNull().default(true),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('reward_coupon_codes_hash_uq').on(t.codeHash),
        check('reward_coupon_codes_hash_valid', sql`${t.codeHash} ~ '^[a-f0-9]{64}$'`),
        check('reward_coupon_codes_reward_valid', sql`${t.rewardType} = 'restore_high_ground'`),
        check('reward_coupon_codes_count_valid', sql`${t.redemptionsCount} >= 0`),
        check(
            'reward_coupon_codes_limits_valid',
            sql`(${t.maxRedemptions} IS NULL OR ${t.maxRedemptions} > 0) AND (${t.maxPerOwner} IS NULL OR ${t.maxPerOwner} > 0)`,
        ),
        check(
            'reward_coupon_codes_dates_valid',
            sql`${t.startsAt} IS NULL OR ${t.expiresAt} IS NULL OR ${t.expiresAt} > ${t.startsAt}`,
        ),
    ],
);

export const RewardCouponCodeRedemptions_Table = pgTable(
    'reward_coupon_code_redemptions',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        couponCodeId: uuid('coupon_code_id')
            .notNull()
            .references(() => RewardCouponCodes_Table.id, { onDelete: 'restrict' }),
        meatbagId: uuid('meatbag_id')
            .notNull()
            .references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        couponId: uuid('coupon_id')
            .notNull()
            .references(() => RewardCoupons_Table.id, { onDelete: 'cascade' }),
        /** Per-operation idempotency, distinct from the coupon's ownership. */
        requestKey: uuid('request_key'),
        redeemedAt: timestamp('redeemed_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        index('reward_coupon_code_redemptions_code_owner_idx').on(t.couponCodeId, t.meatbagId),
        uniqueIndex('reward_coupon_code_redemptions_coupon_uq').on(t.couponId),
        uniqueIndex('reward_coupon_code_redemptions_request_key_uq').on(t.requestKey),
    ],
);

export type RewardTask = typeof RewardTasks_Table.$inferSelect;
export type RewardCoupon = typeof RewardCoupons_Table.$inferSelect;
