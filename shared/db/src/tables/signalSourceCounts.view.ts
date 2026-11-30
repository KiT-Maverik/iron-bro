import { count } from 'drizzle-orm';
import { pgMaterializedView } from 'drizzle-orm/pg-core';

import { Signals_Table } from './signal.table';

/** Demonstration only: refresh this materialized view explicitly after data changes. */
export const SignalSourceCounts_View = pgMaterializedView('signal_source_counts').as((qb) =>
    qb
        .select({
            source: Signals_Table.source,
            signalsCount: count(Signals_Table.id).as('signals_count'),
        })
        .from(Signals_Table)
        .groupBy(Signals_Table.source),
);

export type SignalSourceCount = typeof SignalSourceCounts_View.$inferSelect;
