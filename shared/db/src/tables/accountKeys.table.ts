import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Meatbags_Table, Ironbros_Table, AgentCredentials_Table } from './agentIdentity.table';

/**
 * Durable idempotency receipts. The optional AES-GCM sealed response is retained
 * for at most 15 minutes, never exposed through metadata queries, and destroyed
 * on explicit acknowledgement. Each owner's operation key is unique.
 */
export const AccountKeyActions_Table = pgTable(
    'account_key_actions',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        ownerMeatbagId: uuid('owner_meatbag_id')
            .notNull()
            .references(() => Meatbags_Table.id, { onDelete: 'cascade' }),
        ironbroId: uuid('ironbro_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        idempotencyKey: uuid('idempotency_key').notNull(),
        /** Bind post-consumption retries to the session that made the privileged request. */
        authorizedSessionId: uuid('authorized_session_id'),
        action: text('action').notNull(),
        payloadHash: text('payload_hash').notNull(),
        credentialId: uuid('credential_id').references(() => AgentCredentials_Table.id, { onDelete: 'set null' }),
        sealedKey: text('sealed_key'),
        expiresAt: timestamp('expires_at', { withTimezone: true }),
        acknowledgedAt: timestamp('acknowledged_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        uniqueIndex('account_key_actions_idempotency_uq').on(t.ownerMeatbagId, t.idempotencyKey),
        index('account_key_actions_expiry_idx').on(t.expiresAt),
        check('account_key_actions_action_valid', sql`${t.action} IN ('generate', 'rotate', 'revoke')`),
        check('account_key_actions_payload_hash_valid', sql`${t.payloadHash} ~ '^[a-f0-9]{64}$'`),
    ],
);
