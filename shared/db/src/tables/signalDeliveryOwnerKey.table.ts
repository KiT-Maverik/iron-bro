import { sql } from 'drizzle-orm';
import { boolean, index, pgTable, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { Users_Table } from './user.table';
import { SignalDeliveries_Table } from './signalDelivery.table';

/**
 * Account-scoped issuance invariants, not an authority for delivery ownership.
 * Authorization always follows delivery -> review_session -> user.
 * The owner-key integrity triggers validate these derived rows at COMMIT.
 */
export const SignalDeliveryOwnerKeys_Table = pgTable(
    'signal_delivery_owner_keys',
    {
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'restrict' }),
        idempotencyKey: uuid('idempotency_key').notNull(),
        signalDeliveryId: uuid('signal_delivery_id')
            .notNull()
            .references(() => SignalDeliveries_Table.id, { onDelete: 'cascade' }),
        /** Non-assigned Free deliveries block subsequent Free issuance for this account. */
        isPendingFree: boolean('is_pending_free').notNull().default(false),
    },
    (table) => [
        uniqueIndex('signal_delivery_owner_keys_user_key_uq').on(table.userId, table.idempotencyKey),
        uniqueIndex('signal_delivery_owner_keys_delivery_uq').on(table.signalDeliveryId),
        uniqueIndex('signal_delivery_owner_keys_pending_free_uq')
            .on(table.userId)
            .where(sql`${table.isPendingFree} = true`),
        index('signal_delivery_owner_keys_user_idx').on(table.userId),
    ],
);
