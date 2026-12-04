import { asc, count, eq, inArray } from 'drizzle-orm';
import { SignalSets_Table, SignalSetMembers_Table, Signals_Table } from '@iron-bro/db/restricted';
import { ListSignalSets_Input_Schema } from '@iron-bro/contracts/api';
import type { ListSignalSets_Input, ListSignalSets_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { deriveSignalSetDirectoryMetadata } from './setDirectoryMetadata.js';

/** Stable alphabetical pages, with actual membership facets read only for the selected page. */
export async function listSignalSets(input: ListSignalSets_Input = {}): Promise<ListSignalSets_Output> {
    const { limit, page = 1 } = ListSignalSets_Input_Schema.parse(input);
    const [sets, total] = await Promise.all([
        db
            .select({
                id: SignalSets_Table.id,
                slug: SignalSets_Table.slug,
                name: SignalSets_Table.name,
                description: SignalSets_Table.description,
            })
            .from(SignalSets_Table)
            .orderBy(asc(SignalSets_Table.name), asc(SignalSets_Table.id))
            .limit(limit)
            .offset((page - 1) * limit),
        db.select({ value: count() }).from(SignalSets_Table),
    ]);

    if (!sets.length) return { sets: [], totalCount: total[0]?.value ?? 0 };

    const members = await db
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
        sets: sets.map((set) => ({
            ...set,
            ...deriveSignalSetDirectoryMetadata(grouped.get(set.id) ?? []),
        })),
        totalCount: total[0]?.value ?? 0,
    };
}

/** Unpaginated identity-only lookup for the existing MCP get_sets contract. */
export async function listAllSignalSets() {
    const sets = await db
        .select({
            id: SignalSets_Table.id,
            slug: SignalSets_Table.slug,
            name: SignalSets_Table.name,
            description: SignalSets_Table.description,
        })
        .from(SignalSets_Table)
        .orderBy(asc(SignalSets_Table.name), asc(SignalSets_Table.id));
    return { sets };
}
