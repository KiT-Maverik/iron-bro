import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { ReviewSessions_Table } from './reviewSession.table';
import { Users_Table } from './user.table';

/**
 * Append-only credit ledger. The account balance is SUM(amount) for a user.
 * Each session event is idempotent; welcome credits are granted only once.
 */
export const CreditTransactions_Table = pgTable(
    'credit_transactions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id').notNull().references(() => Users_Table.id, { onDelete: 'restrict' }),
        reviewSessionId: uuid('review_session_id')
            .references(() => ReviewSessions_Table.id, { onDelete: 'restrict' }),
        type: text('type', {
            enum: ['welcome', 'review_spend', 'report_reward', 'refund'],
        }).notNull(),
        amount: integer('amount').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        index('credit_transactions_user_id_idx').on(table.userId),
        uniqueIndex('credit_transactions_welcome_user_uq').on(table.userId).where(sql`${table.type} = 'welcome'`),
        uniqueIndex('credit_transactions_session_type_uq').on(table.reviewSessionId, table.type),
        check('credit_transactions_amount_valid', sql`
            (${table.type} = 'welcome' AND ${table.amount} = 3)
            OR (${table.type} = 'review_spend' AND ${table.amount} = -1)
            OR (${table.type} IN ('report_reward', 'refund') AND ${table.amount} = 1)
        `),
        check('credit_transactions_session_valid', sql`
            (${table.type} = 'welcome' AND ${table.reviewSessionId} IS NULL)
            OR (${table.type} <> 'welcome' AND ${table.reviewSessionId} IS NOT NULL)
        `),
    ],
);

export type CreditTransaction_Select = typeof CreditTransactions_Table.$inferSelect;
export type CreditTransaction_Insert = typeof CreditTransactions_Table.$inferInsert;
