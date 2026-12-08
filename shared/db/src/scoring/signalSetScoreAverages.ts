import { sql } from 'drizzle-orm';
import { Signals_Table } from '../tables/signal.table.js';
import { SignalSets_Table } from '../tables/signalSet.table.js';
import { SignalSetMembers_Table } from '../tables/signalSetMember.table.js';

/** Correlated mean over unique set members; an empty set has neutral zero scores. */
export function signalSetScoreAverages() {
    const mean = (
        column:
            | typeof Signals_Table.weight
            | typeof Signals_Table.rating
            | typeof Signals_Table.performanceScore
            | typeof Signals_Table.concordance,
    ) =>
        sql<number>`COALESCE((
            SELECT AVG(${column})::double precision
            FROM ${SignalSetMembers_Table}
            INNER JOIN ${Signals_Table}
                ON ${SignalSetMembers_Table.signalId} = ${Signals_Table.id}
            WHERE ${SignalSetMembers_Table.setId} = ${SignalSets_Table.id}
        ), 0)`;
    return {
        weight: mean(Signals_Table.weight),
        rating: mean(Signals_Table.rating),
        performanceScore: mean(Signals_Table.performanceScore),
        // AVG ignores NULL members; unlike weight/rating, no evidence is unknown, not zero.
        concordance: sql<number | null>`(
            SELECT AVG(${Signals_Table.concordance})::double precision
            FROM ${SignalSetMembers_Table}
            INNER JOIN ${Signals_Table}
                ON ${SignalSetMembers_Table.signalId} = ${Signals_Table.id}
            WHERE ${SignalSetMembers_Table.setId} = ${SignalSets_Table.id}
        )`,
    };
}
