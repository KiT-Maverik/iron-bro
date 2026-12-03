import { inArray } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { subscriptionConstraints } from '../constants/subscription.constraints.js';

import { Users_Table } from './user.table';

/** Local payment-provider entitlement snapshot. Payment details are not stored. */
export const Subscriptions_Table = pgTable(
    'subscriptions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'restrict' }),
        provider: text('provider').notNull(),
        providerSubscriptionId: text('provider_subscription_id').notNull(),
        status: text('status', {
            enum: subscriptionConstraints.status.enum,
        }).notNull(),
        currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }).notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        uniqueIndex('subscriptions_provider_id_uq').on(table.provider, table.providerSubscriptionId),
        index('subscriptions_user_id_idx').on(table.userId),
        check(
            'subscriptions_status_valid',
            inArray(table.status, [...subscriptionConstraints.status.enum]).inlineParams(),
        ),
    ],
);

export type Subscription_Select = typeof Subscriptions_Table.$inferSelect;
export type Subscription_Insert = typeof Subscriptions_Table.$inferInsert;
