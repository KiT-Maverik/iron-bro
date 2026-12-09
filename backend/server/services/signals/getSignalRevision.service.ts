import { and, eq, sql } from 'drizzle-orm';
import { SignalRevisions_Table, Signals_Table } from '@iron-bro/db/restricted';
import {
    GetSignalRevision_Input_Schema,
    GetSignalRevision_Output_Schema,
} from '@iron-bro/contracts/api';
import type { GetSignalRevision_Input, GetSignalRevision_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';

/** Public, immutable revision fetch; never returns owner identifiers or scores. */
export async function getPublishedSignalRevision(
    raw: GetSignalRevision_Input,
): Promise<GetSignalRevision_Output | null> {
    const { id, revisionNumber } = GetSignalRevision_Input_Schema.parse(raw);
    const [revision] = await db
        .select({
            id: SignalRevisions_Table.id,
            content: SignalRevisions_Table.content,
            publishedAt: SignalRevisions_Table.publishedAt,
            isCurrent: sql<boolean>`${Signals_Table.publishedRevisionId} = ${SignalRevisions_Table.id}`,
        })
        .from(SignalRevisions_Table)
        .innerJoin(Signals_Table, eq(SignalRevisions_Table.signalId, Signals_Table.id))
        .where(and(eq(SignalRevisions_Table.signalId, id), eq(SignalRevisions_Table.revisionNumber, revisionNumber)))
        .limit(1);
    if (!revision) return null;
    return GetSignalRevision_Output_Schema.parse({
        ...revision.content,
        signalRevisionId: revision.id,
        signalRevisionNumber: revisionNumber,
        signalRevisionPublishedAt: revision.publishedAt.toISOString(),
        isCurrent: revision.isCurrent,
    });
}
