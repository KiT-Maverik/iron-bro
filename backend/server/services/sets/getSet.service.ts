import { and, asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { SignalSets_Table, SignalSetMembers_Table, Signals_Table, type SignalDatabase } from '@iron-bro/db/restricted';
import type { GetSignalSet_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { signalSummaryProjection } from '../signals/signal.projection.js';
import { deriveSignalSetCoverage } from './setMetadata.js';
import { getPublicSignalSetStatistics } from './setAnalytics.service.js';

/** Resolve UUID or canonical slug, then read membership using the stable internal UUID. */
export async function getSignalSet(identifier: string): Promise<GetSignalSet_Output | null> {
    const condition = z.uuid().safeParse(identifier).success
        ? eq(SignalSets_Table.id, identifier)
        : eq(SignalSets_Table.slug, identifier);

    // Visibility and all public membership/analytics must be read from the same
    // MVCC snapshot. Otherwise a concurrent Public -> Private transition and
    // membership replacement can mix an earlier public status with later
    // private-only members in a visitor response.
    return db.transaction(
        async (tx) => {
            const [set] = await tx
                .select()
                .from(SignalSets_Table)
                .where(and(condition, eq(SignalSets_Table.visibility, 'public')))
                .limit(1);
            if (!set) return null;
            const signals = await tx
                .select(signalSummaryProjection)
                .from(SignalSetMembers_Table)
                .innerJoin(Signals_Table, eq(SignalSetMembers_Table.signalId, Signals_Table.id))
                .where(eq(SignalSetMembers_Table.setId, set.id))
                .orderBy(asc(Signals_Table.name), asc(Signals_Table.id));
            const { areas, categories } = deriveSignalSetCoverage(signals);
            // The analytics helper performs only SELECTs; keep them in this
            // transaction's snapshot instead of fetching through the pool.
            const statistics = await getPublicSignalSetStatistics(set.id, tx as unknown as SignalDatabase, {
                weight: set.weight,
                rating: set.rating,
                performanceScore: set.performanceScore,
                consensusScore: set.consensusScore,
            });
            return {
                id: set.id,
                slug: set.slug,
                name: set.name,
                description: set.description,
                type: set.type,
                signalCount: signals.length,
                categories,
                areas,
                signals,
                statistics,
            } satisfies GetSignalSet_Output;
        },
        { isolationLevel: 'repeatable read', accessMode: 'read only' },
    );
}
