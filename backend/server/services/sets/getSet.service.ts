import { asc, eq, inArray } from 'drizzle-orm';
import { SignalSets_Table, Signals_Table } from '@iron-bro/db/restricted';
import { GetSignalSet_Output_Schema } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { signalSummaryProjection } from '../signals/signal.projection.js';

/** One bounded membership query; compose categories from its actual published signals. */
export async function getSignalSet(id: string) {
    const [set] = await db.select().from(SignalSets_Table).where(eq(SignalSets_Table.id, id)).limit(1);
    if (!set) return null;
    const signals = set.signalIds.length
        ? await db
              .select(signalSummaryProjection)
              .from(Signals_Table)
              .where(inArray(Signals_Table.id, set.signalIds))
              .orderBy(asc(Signals_Table.name), asc(Signals_Table.id))
        : [];
    const counts = new Map<string, number>();
    for (const signal of signals) {
        for (const category of new Set(signal.categories)) {
            counts.set(category, (counts.get(category) ?? 0) + 1);
        }
    }
    const categories = [...counts.entries()]
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
    return GetSignalSet_Output_Schema.parse({
        id: set.id,
        name: set.name,
        description: set.description,
        signalCount: signals.length,
        categories,
        signals,
    });
}
