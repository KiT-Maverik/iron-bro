import { pgTable, boolean, primaryKey, timestamp, uuid } from 'drizzle-orm/pg-core';
import { Ironbros_Table } from './agentIdentity.table.js';
import { SignalCategory_Enum } from './signal.table.js';

/** Only deviations from catalog defaults are stored, per Iron Bro (not per human). */
export const IronbroSafeguardPolicies_Table = pgTable(
    'ironbro_safeguard_policies',
    {
        ironbroId: uuid('ironbro_id')
            .notNull()
            .references(() => Ironbros_Table.userId, { onDelete: 'cascade' }),
        category: SignalCategory_Enum('category').notNull(),
        requireHumanApproval: boolean('require_human_approval').notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [primaryKey({ columns: [table.ironbroId, table.category] })],
);

export type IronbroSafeguardPolicy_Select = typeof IronbroSafeguardPolicies_Table.$inferSelect;
export type IronbroSafeguardPolicy_Insert = typeof IronbroSafeguardPolicies_Table.$inferInsert;
