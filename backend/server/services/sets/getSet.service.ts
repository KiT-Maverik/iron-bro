import { asc, eq } from 'drizzle-orm';
import { SignalSets_Table, SignalSetMembers_Table, Signals_Table } from '@iron-bro/db/restricted';
import type { GetSignalSet_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { signalSummaryProjection } from '../signals/signal.projection.js';
import { deriveSignalSetCoverage } from './setMetadata.js';

/** One bounded membership query; compose categories from its actual published signals. */
export async function getSignalSet(id: string): Promise<GetSignalSet_Output | null> {
    const [set] = await db.select().from(SignalSets_Table).where(eq(SignalSets_Table.id, id)).limit(1);
    if (!set) return null;
    const signals = await db
        .select(signalSummaryProjection)
        .from(SignalSetMembers_Table)
        .innerJoin(Signals_Table, eq(SignalSetMembers_Table.signalId, Signals_Table.id))
        .where(eq(SignalSetMembers_Table.setId, id))
        .orderBy(asc(Signals_Table.name), asc(Signals_Table.id));
    const { areas, categories } = deriveSignalSetCoverage(signals);
    return ({
        id: set.id,
        slug: set.slug,
        name: set.name,
        description: set.description,
        signalCount: signals.length,
        categories,
        areas,
        signals,
    } satisfies GetSignalSet_Output);
}
