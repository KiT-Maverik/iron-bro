import { and, asc, eq, sql, type SQL } from 'drizzle-orm';
import {
    Signals_Table,
    SignalStatistics_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalSetStatistics_Table,
} from '@iron-bro/db/restricted';
import {
    GetSignal_Input_Schema,
    ListSignals_Input_Schema,
    makeListCursor,
    parseListCursor,
} from '@iron-bro/contracts/api';
import type {
    GetSignal_Input,
    ListSignals_Input,
    GetSignal_Output,
    ListSignals_Output,
    GetSignalStatistics_Output,
} from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { signalPublicProjection, signalSummaryProjection, projectSignalNested } from './signal.projection.js';
import { organizeSignalStatistics } from './signalStatistics.projection.js';

export async function listPublishedSignals(raw: ListSignals_Input): Promise<ListSignals_Output> {
    const input = ListSignals_Input_Schema.parse(raw);
    const predicates: SQL[] = [];
    if (input.category) predicates.push(eq(Signals_Table.category, input.category));
    if (input.area) predicates.push(sql`${input.area} = ANY(${Signals_Table.areas})`);
    if (input.setId)
        predicates.push(sql`EXISTS (
    SELECT 1 FROM ${SignalSetMembers_Table}
    WHERE ${SignalSetMembers_Table.signalId} = ${Signals_Table.id}
    AND ${SignalSetMembers_Table.setId} = ${input.setId}::uuid
  )`);
    if (input.cursor) {
        const after = parseListCursor(input.cursor, input);
        predicates.push(sql`(${Signals_Table.category}, ${Signals_Table.index}, ${Signals_Table.id})
            > (${after.category}::signal_primary_category, ${after.index}, ${after.id}::uuid)`);
    }

    // Keep the page read and optional per-set counter update atomic.
    return db.transaction(async (tx) => {
        // Fetch one extra row for a stable, deterministic cursor without COUNT(*).
        const rows = await tx
            .select(signalSummaryProjection)
            .from(Signals_Table)
            .where(and(...predicates))
            .orderBy(asc(Signals_Table.category), asc(Signals_Table.index), asc(Signals_Table.id))
            .limit(input.limit + 1);
        const more = rows.length > input.limit;
        const signals = rows.slice(0, input.limit);
        const result = {
            signals,
            nextCursor: more && signals.length ? makeListCursor(signals[signals.length - 1]!, input) : null,
        } satisfies ListSignals_Output;
        if (input.setId) {
            // Unknown public set IDs still return an empty list, not an FK error.
            const [set] = await tx
                .select({ id: SignalSets_Table.id })
                .from(SignalSets_Table)
                .where(eq(SignalSets_Table.id, input.setId))
                .limit(1);
            if (set) {
                // Every page request counts independently, even an empty final page.
                await tx
                    .insert(SignalSetStatistics_Table)
                    .values({ setId: input.setId, deliveryCount: 1 })
                    .onConflictDoUpdate({
                        target: SignalSetStatistics_Table.setId,
                        set: { deliveryCount: sql`${SignalSetStatistics_Table.deliveryCount} + 1` },
                    });
            }
        }
        return result;
    });
}

export async function getPublishedSignal(raw: GetSignal_Input): Promise<GetSignal_Output | null> {
    const { id } = GetSignal_Input_Schema.parse(raw);
    const [signal] = await db
        .select(signalPublicProjection)
        .from(Signals_Table)
        .where(eq(Signals_Table.id, id))
        .limit(1);
    if (!signal) return null;
    const statistics = organizeSignalStatistics(await loadPublicSignalStatisticBuckets(id));
    return { ...projectSignalNested(signal), statistics } satisfies GetSignal_Output;
}

// Minimum global reporting volume and bucket frequency for public read access.
// Suppressed buckets are *unknown*, not zeros; no per-user data is exposed.
const MIN_PUBLIC_DELIVERIES = 10;
const MIN_PUBLIC_BUCKET_COUNT = 5;

async function loadPublicSignalStatisticBuckets(id: string): Promise<GetSignalStatistics_Output> {
    const rows = await db
        .select({
            parameter: SignalStatistics_Table.parameter,
            value: SignalStatistics_Table.value,
            count: SignalStatistics_Table.count,
        })
        .from(SignalStatistics_Table)
        .where(eq(SignalStatistics_Table.signalId, id));

    const total = rows
        .filter((row) => row.parameter === 'delivery' && row.value === 'served')
        .reduce((count, row) => count + row.count, 0);
    return {
        signalId: id,
        available: total >= MIN_PUBLIC_DELIVERIES,
        buckets: total >= MIN_PUBLIC_DELIVERIES ? rows.filter((row) => row.count >= MIN_PUBLIC_BUCKET_COUNT) : [],
    } satisfies GetSignalStatistics_Output;
}

export async function getPublishedSignalStatistics(raw: { id: string }) {
    const { id } = GetSignal_Input_Schema.parse(raw);
    const [signal] = await db
        .select({ id: Signals_Table.id })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, id))
        .limit(1);
    return signal ? loadPublicSignalStatisticBuckets(id) : null;
}
