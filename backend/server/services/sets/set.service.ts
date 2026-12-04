import { asc } from 'drizzle-orm';
import { SignalSets_Table } from '@iron-bro/db/restricted';
import type { ListSignalSets_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';

/** Stable, alphabetically ordered public identity list. Never exposes raw membership. */
export async function listSignalSets(): Promise<ListSignalSets_Output> {
    const sets = await db
        .select({
            id: SignalSets_Table.id,
            slug: SignalSets_Table.slug,
            name: SignalSets_Table.name,
            description: SignalSets_Table.description,
        })
        .from(SignalSets_Table)
        .orderBy(asc(SignalSets_Table.name), asc(SignalSets_Table.id));
    return ({ sets } satisfies ListSignalSets_Output);
}
