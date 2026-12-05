import { index, pgTable, timestamp, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table';

/**
 * Current access restriction only; deliberately no event history, per-signal ID,
 * disclosure reason or security details. An expired row has no effect even
 * before the optional cleanup job runs.
 */
export const ContributionRestrictions_Table = pgTable(
    'contribution_restrictions',
    {
        userId: uuid('user_id')
            .primaryKey()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    },
    (table) => [index('contribution_restrictions_expires_at_idx').on(table.expiresAt)],
);

export type ContributionRestriction_Select = typeof ContributionRestrictions_Table.$inferSelect;
export type ContributionRestriction_Insert = typeof ContributionRestrictions_Table.$inferInsert;
