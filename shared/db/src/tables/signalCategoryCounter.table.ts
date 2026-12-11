import { sql } from 'drizzle-orm';
import { bigint, check, pgTable } from 'drizzle-orm/pg-core';
import { SignalCategory_Enum } from './signal.table.js';

/** Internal DB-owned counter. Never allocate indices in HTTP or MCP services. */
export const SignalCategoryCounters_Table = pgTable(
    'signal_category_counters',
    {
        category: SignalCategory_Enum('category').primaryKey(),
        lastIndex: bigint('last_index', { mode: 'number' }).notNull(),
    },
    (table) => [check('signal_category_counters_last_index_check', sql`${table.lastIndex} >= 0`)],
);
