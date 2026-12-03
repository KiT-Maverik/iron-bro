import { asc, eq } from 'drizzle-orm';
import { SignalSets_Table, SignalSetMembers_Table, Signals_Table } from '@iron-bro/db/restricted';
import { GetSignalSet_Output_Schema } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { signalSummaryProjection } from '../signals/signal.projection.js';

/** One bounded membership query; compose categories from its actual published signals. */
export async function getSignalSet(id: string) {
    const [set] = await db.select().from(SignalSets_Table).where(eq(SignalSets_Table.id, id)).limit(1);
    if (!set) return null;
    const signals = await db
        .select(signalSummaryProjection)
        .from(SignalSetMembers_Table)
        .innerJoin(Signals_Table, eq(SignalSetMembers_Table.signalId, Signals_Table.id))
        .where(eq(SignalSetMembers_Table.setId, id))
        .orderBy(asc(Signals_Table.name), asc(Signals_Table.id));
    const counts = new Map<string, number>();
    for (const signal of signals) {
        counts.set(signal.category, (counts.get(signal.category) ?? 0) + 1);
    }
    const areas = [...new Set(signals.flatMap((signal) => signal.areas))].sort();
    const categories = [...counts.entries()]
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
    return GetSignalSet_Output_Schema.parse({
        id: set.id,
        slug: set.slug,
        name: set.name,
        description: set.description,
        signalCount: signals.length,
        categories,
        areas,
        signals,
    });
}
