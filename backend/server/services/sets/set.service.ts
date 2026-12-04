import { and, asc, count, eq, inArray, sql, type SQL } from 'drizzle-orm';
import { SignalSets_Table, SignalSetMembers_Table, Signals_Table, type SignalDatabase } from '@iron-bro/db/restricted';
import { ListSignalSets_Input_Schema } from '@iron-bro/contracts/api';
import { GetSets_Input_Schema } from '@iron-bro/contracts/mcp';
import type { ListSignalSets_Input, ListSignalSets_Output } from '@iron-bro/contracts/api';
import type { GetSets_Input } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { deriveSignalSetDirectoryMetadata } from './setDirectoryMetadata.js';

type SetFilters = Pick<ListSignalSets_Input, 'type' | 'category' | 'area' | 'languages' | 'frameworks'>;

/**
 * One correlated EXISTS enforces ALL requested member facets on the SAME signal.
 * Filtering before LIMIT/OFFSET and COUNT prevents incorrect pagination.
 */
function setFilterPredicates(input: SetFilters): SQL[] {
    const predicates: SQL[] = [];
    if (input.type) predicates.push(eq(SignalSets_Table.type, input.type));

    const signalPredicates: SQL[] = [];
    if (input.category) signalPredicates.push(eq(Signals_Table.category, input.category));
    if (input.area) signalPredicates.push(sql`${input.area} = ANY(${Signals_Table.areas})`);
    for (const key of ['languages', 'frameworks'] as const) {
        const value = input[key];
        if (!value) continue;
        const match = sql`${value} = ANY(${Signals_Table[key]})`;
        // Match public signal-catalog behavior; "agnostic" selection remains exact.
        signalPredicates.push(
            value === 'agnostic' ? match : sql`(${match} OR 'agnostic' = ANY(${Signals_Table[key]}))`,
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
    return predicates;
}

/** Stable alphabetical pages, with coverage derived from actual membership. */
export async function listSignalSets(
    input: ListSignalSets_Input = {},
    database: SignalDatabase = db,
): Promise<ListSignalSets_Output> {
    const { limit, page = 1, ...filters } = ListSignalSets_Input_Schema.parse(input);
    const predicates = setFilterPredicates(filters);
    const [sets, total] = await Promise.all([
        database
            .select({
                id: SignalSets_Table.id,
                slug: SignalSets_Table.slug,
                name: SignalSets_Table.name,
                description: SignalSets_Table.description,
                type: SignalSets_Table.type,
            })
            .from(SignalSets_Table)
            .where(and(...predicates))
            .orderBy(asc(SignalSets_Table.name), asc(SignalSets_Table.id))
            .limit(limit)
            .offset((page - 1) * limit),
        database
            .select({ value: count() })
            .from(SignalSets_Table)
            .where(and(...predicates)),
    ]);
    if (!sets.length) return { sets: [], totalCount: total[0]?.value ?? 0 };

    const members = await database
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
        sets: sets.map((set) => ({ ...set, ...deriveSignalSetDirectoryMetadata(grouped.get(set.id) ?? []) })),
        totalCount: total[0]?.value ?? 0,
    };
}

/** Unpaginated MCP directory uses the exact same SQL filter semantics. */
export async function listAllSignalSets(input: GetSets_Input = {}, database: SignalDatabase = db) {
    const predicates = setFilterPredicates(GetSets_Input_Schema.parse(input));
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
