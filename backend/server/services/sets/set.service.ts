import { and, asc, count, desc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import {
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalDeliveries_Table,
    SignalStatistics_Table,
    Signals_Table,
    type SignalDatabase,
} from '@iron-bro/db/restricted';
import { ListSignalSets_Input_Schema, catalogFacetKeys, splitCatalogFilter } from '@iron-bro/contracts/api';
import type { CatalogFacetKey } from '@iron-bro/contracts/api';
import { GetSets_Input_Schema } from '@iron-bro/contracts/mcp';
import type { ListSignalSets_Input, ListSignalSets_Output } from '@iron-bro/contracts/api';
import type { GetSets_Input } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { MIN_PUBLIC_STATISTICS_DELIVERIES } from '../../constants/statistics.constants.js';
import { deriveSignalSetDirectoryMetadata } from './setDirectoryMetadata.js';

type SetFilters = Pick<ListSignalSets_Input, 'type' | 'category' | 'area' | CatalogFacetKey>;

/**
 * One correlated EXISTS enforces ALL requested member facets on the SAME signal.
 * Filtering before LIMIT/OFFSET and COUNT prevents incorrect pagination.
 */
function setFilterPredicates(input: SetFilters, allowMultipleValues = true): SQL[] {
    // MCP get_sets keeps its legacy single-string matching; only HTTP filters use comma-separated OR.
    const selectedValues = (value?: string) => (allowMultipleValues ? splitCatalogFilter(value) : value ? [value] : []);
    const predicates: SQL[] = [];
    if (input.type) predicates.push(eq(SignalSets_Table.type, input.type));

    const signalPredicates: SQL[] = [];
    if (input.category) {
        signalPredicates.push(
            inArray(
                Signals_Table.category,
                selectedValues(input.category) as (typeof Signals_Table.$inferSelect.category)[],
            ),
        );
    }
    if (input.area) {
        const selected = selectedValues(input.area);
        signalPredicates.push(
            sql`${Signals_Table.areas} && ARRAY[${sql.join(
                selected.map((value) => sql`${value}`),
                sql`, `,
            )}]::signal_area[]`,
        );
    }
    for (const key of catalogFacetKeys) {
        const selected = selectedValues(input[key]);
        if (!selected.length) continue;
        const column = Signals_Table[key];
        const match = sql`${column} && ARRAY[${sql.join(
            selected.map((value) => sql`${value}`),
            sql`, `,
        )}]::text[]`;
        signalPredicates.push(
            (key === 'architectureStyles' || key === 'languages' || key === 'frameworks') &&
                selected.some((value) => value !== 'agnostic')
                ? sql`(${match} OR 'agnostic' = ANY(${column}))`
                : match,
        );
    }

    if (signalPredicates.length) {
        predicates.push(sql`EXISTS (
            SELECT 1 FROM ${SignalSetMembers_Table}
            INNER JOIN ${Signals_Table}
                ON ${SignalSetMembers_Table.signalId} = ${Signals_Table.id}
            WHERE ${SignalSetMembers_Table.setId} = ${SignalSets_Table.id}
              AND ${and(...signalPredicates)}
        )`);
    }
    // Owner-private collections must never appear in the public catalog.
    predicates.push(eq(SignalSets_Table.visibility, 'public'));
    return predicates;
}

/**
 * Never rank sets on scores hidden by the public statistics gate.
 * PostgreSQL evaluates the gate over distinct MCP delivery rows, not legacy
 * set-statistics counters or catalog page views. Hidden sets are grouped
 * last, in neutral alphabetical order, regardless of their private scores.
 */
function setDirectoryOrder(
    sortBy?: 'weight' | 'rating' | 'performanceScore' | 'consensusScore',
    sortOrder: 'asc' | 'desc' = 'desc',
) {
    const alphabetical = [asc(SignalSets_Table.name), asc(SignalSets_Table.id)];
    if (!sortBy) return alphabetical;

    const visible = sql`(
        SELECT count(*) >= ${MIN_PUBLIC_STATISTICS_DELIVERIES}
        FROM ${SignalDeliveries_Table}
        WHERE ${SignalDeliveries_Table.signalSetId} = ${SignalSets_Table.id}
    )`;
    const publicScore = sql<number | null>`CASE WHEN ${visible} THEN ${SignalSets_Table[sortBy]} END`;
    // Unknown Consensus is not zero and must follow observed values in both directions.
    const hasScore = sql`(${visible} AND ${SignalSets_Table[sortBy]} IS NOT NULL)`;
    return [
        asc(sql`CASE WHEN ${hasScore} THEN 0 ELSE 1 END`),
        sortOrder === 'asc' ? asc(publicScore) : desc(publicScore),
        ...alphabetical,
    ];
}

/** Stable pages, with coverage derived from actual membership. */
export async function listSignalSets(
    input: ListSignalSets_Input = {},
    database: SignalDatabase = db,
): Promise<ListSignalSets_Output> {
    const { limit, page = 1, sortBy, sortOrder, ...filters } = ListSignalSets_Input_Schema.parse(input);
    const predicates = setFilterPredicates(filters);
    // A set can switch Public -> Private concurrently with member edits.
    // Directory rows, facets and totals must all describe one MVCC snapshot.
    return database.transaction(async (tx) => {
    const [sets, total] = await Promise.all([
        tx
            .select({
                id: SignalSets_Table.id,
                slug: SignalSets_Table.slug,
                name: SignalSets_Table.name,
                description: SignalSets_Table.description,
                type: SignalSets_Table.type,
                weight: SignalSets_Table.weight,
                rating: SignalSets_Table.rating,
                performanceScore: SignalSets_Table.performanceScore,
                consensusScore: SignalSets_Table.consensusScore,
                // Match the privacy gate used by getPublicSignalSetStatistics.
                publicDeliveries: sql<number>`(
                    SELECT count(*) FROM ${SignalDeliveries_Table} AS deliveries
                    WHERE deliveries.signal_set_id = signal_sets.id
                )`.mapWith(Number),
                memberServed: sql<number>`(
                    SELECT COALESCE(sum(stats.count), 0)
                    FROM ${SignalSetMembers_Table} AS members
                    JOIN ${SignalStatistics_Table} AS stats
                      ON stats.signal_id = members.signal_id
                    WHERE members.set_id = signal_sets.id
                      AND stats.parameter = 'delivery'
                      AND stats.value = 'served'
                )`.mapWith(Number),
            })
            .from(SignalSets_Table)
            .where(and(...predicates))
            .orderBy(...setDirectoryOrder(sortBy, sortOrder))
            .limit(limit)
            .offset((page - 1) * limit),
        tx
            .select({ value: count() })
            .from(SignalSets_Table)
            .where(and(...predicates)),
    ]);
    if (!sets.length) return { sets: [], totalCount: total[0]?.value ?? 0 };

    const members = await tx
        .select({
            setId: SignalSetMembers_Table.setId,
            category: Signals_Table.category,
            areas: Signals_Table.areas,
            architectureStyles: Signals_Table.architectureStyles,
            languages: Signals_Table.languages,
            frameworks: Signals_Table.frameworks,
            runtimes: Signals_Table.runtimes,
            ecosystems: Signals_Table.ecosystems,
            tools: Signals_Table.tools,
            agentEnvironments: Signals_Table.agentEnvironments,
        })
        .from(SignalSetMembers_Table)
        .innerJoin(Signals_Table, eq(SignalSetMembers_Table.signalId, Signals_Table.id))
        .where(
            inArray(
                SignalSetMembers_Table.setId,
                sets.map((set) => set.id),
            ),
        );

    const grouped = new Map<string, typeof members>();
    for (const member of members) {
        const group = grouped.get(member.setId) ?? [];
        group.push(member);
        grouped.set(member.setId, group);
    }

    return {
        sets: sets.map(
            ({ weight, rating, performanceScore, consensusScore, publicDeliveries, memberServed, ...set }) => ({
                ...set,
                ...deriveSignalSetDirectoryMetadata(grouped.get(set.id) ?? []),
                performance:
                    publicDeliveries < MIN_PUBLIC_STATISTICS_DELIVERIES
                        ? null
                        : { served: memberServed, scores: { weight, rating, performanceScore, consensusScore } },
            }),
        ),
        totalCount: total[0]?.value ?? 0,
    };
    }, { isolationLevel: 'repeatable read', accessMode: 'read only' });
}

/** Unpaginated MCP directory uses the exact same SQL filter semantics. */
export async function listAllSignalSets(input: GetSets_Input = {}, database: SignalDatabase = db) {
    const predicates = setFilterPredicates(GetSets_Input_Schema.parse(input), false);
    const sets = await database
        .select({
            id: SignalSets_Table.id,
            slug: SignalSets_Table.slug,
            name: SignalSets_Table.name,
            description: SignalSets_Table.description,
            type: SignalSets_Table.type,
        })
        .from(SignalSets_Table)
        .where(and(...predicates))
        .orderBy(asc(SignalSets_Table.name), asc(SignalSets_Table.id));
    return { sets };
}
