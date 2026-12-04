import { and, asc, count, eq, sql, type SQL } from 'drizzle-orm';
import { catalogFacetKeys } from '@iron-bro/contracts/api';
import {
    Signals_Table,
    SignalStatistics_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalSetStatistics_Table,
} from '@iron-bro/db/restricted';
import {
    GetSignal_Input_Schema,
    SignalId_Input_Schema,
    ListSignals_Input_Schema,
    makeListCursor,
    parseListCursor,
} from '@iron-bro/contracts/api';
import type {
    GetSignal_Input,
    GetSignal_Output,
    GetSignalStatistics_Output,
    ListSignals_Input,
    PublicCatalogListSignals_Output,
} from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import {
    MIN_PUBLIC_STATISTICS_DELIVERIES,
    MIN_PUBLIC_STATISTICS_BUCKET_COUNT,
} from '../../constants/statistics.constants.js';
import { signalPublicProjection, signalSummaryProjection, projectSignalNested } from './signal.projection.js';
import { organizeSignalStatistics } from './signalStatistics.projection.js';

export async function listPublishedSignals(raw: ListSignals_Input): Promise<PublicCatalogListSignals_Output> {
    const input = ListSignals_Input_Schema.parse(raw);
    const predicates: SQL[] = [];
    if (input.category) predicates.push(eq(Signals_Table.category, input.category));
    if (input.area) predicates.push(sql`${input.area} = ANY(${Signals_Table.areas})`);
    for (const key of catalogFacetKeys) {
        const selected = input[key];
        if (!selected) continue;
        const column = Signals_Table[key];
        // Universal applicability complements technology-specific selection.
        // Selecting "agnostic" itself is exact, never an "all" filter.
        const match = sql`${selected} = ANY(${column})`;
        predicates.push(
            (key === 'architectureStyles' || key === 'languages' || key === 'frameworks') && selected !== 'agnostic'
                ? sql`(${match} OR 'agnostic' = ANY(${column}))`
                : match,
        );
    }
    if (input.setId)
        predicates.push(sql`EXISTS (
    SELECT 1 FROM ${SignalSetMembers_Table}
    WHERE ${SignalSetMembers_Table.signalId} = ${Signals_Table.id}
    AND ${SignalSetMembers_Table.setId} = ${input.setId}::uuid
  )`);
    const cursorPredicates: SQL[] = [];
    if (input.cursor) {
        const after = parseListCursor(input.cursor, input);
        cursorPredicates.push(sql`(${Signals_Table.category}, ${Signals_Table.index}, ${Signals_Table.id})
            > (${after.category}::signal_primary_category, ${after.index}, ${after.id}::uuid)`);
    }

    // Count the full filtered set (not only records after the current cursor).
    // Keep count, page retrieval and optional per-set statistics update atomic.
    return db.transaction(async (tx) => {
        const [countRow] = await tx
            .select({ totalCount: count() })
            .from(Signals_Table)
            .where(and(...predicates));
        // Fetch one extra row for a stable, deterministic cursor.
        const rows = await tx
            .select(signalSummaryProjection)
            .from(Signals_Table)
            .where(and(...predicates, ...cursorPredicates))
            .orderBy(asc(Signals_Table.category), asc(Signals_Table.index), asc(Signals_Table.id))
            .limit(input.limit + 1)
            .offset(input.page ? (input.page - 1) * input.limit : 0);
        const more = rows.length > input.limit;
        const signals = rows.slice(0, input.limit);
        const result = {
            signals,
            totalCount: countRow?.totalCount ?? 0,
            nextCursor: more && signals.length ? makeListCursor(signals[signals.length - 1]!, input) : null,
        } satisfies PublicCatalogListSignals_Output;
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
    const identifier = SignalId_Input_Schema.safeParse({ id });
    const condition = identifier.success ? eq(Signals_Table.id, identifier.data.id) : eq(Signals_Table.slug, id);
    const [signal] = await db.select(signalPublicProjection).from(Signals_Table).where(condition).limit(1);
    if (!signal) return null;
    const statistics = organizeSignalStatistics(await loadPublicSignalStatisticBuckets(signal.id));
    return { ...projectSignalNested(signal), statistics } satisfies GetSignal_Output;
}

// Suppressed buckets are unknown, not zeros; no per-user data is exposed.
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
        buckets:
            total >= MIN_PUBLIC_STATISTICS_DELIVERIES
                ? rows.filter((row) => row.count >= MIN_PUBLIC_STATISTICS_BUCKET_COUNT)
                : null,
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
