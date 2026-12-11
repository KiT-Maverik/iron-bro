import { inArray } from 'drizzle-orm';
import { SignalSets_Table } from '@iron-bro/db/restricted';
import type { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';

/**
 * Validate the COMPLETE requested union using the caller's MVCC snapshot.
 * A private set must belong to the caller; unauthorised and missing IDs are
 * indistinguishable. A public user-created Community set needs no private gate.
 */
export async function resolveSelectedSignalSets(
    executor: typeof db,
    userId: string,
    requested: readonly string[],
): Promise<{ publicSetIds: string[]; privateSetIds: string[] }> {
    const setIds = [...new Set(requested)];
    if (setIds.length !== requested.length)
        throw new McpHttpError(400, 'INVALID_FILTERS', 'Duplicate Signal Set IDs');
    if (!setIds.length) return { publicSetIds: [], privateSetIds: [] };

    const rows = await executor
        .select({
            id: SignalSets_Table.id,
            visibility: SignalSets_Table.visibility,
            ownerUserId: SignalSets_Table.ownerUserId,
        })
        .from(SignalSets_Table)
        .where(inArray(SignalSets_Table.id, setIds));
    if (rows.length !== setIds.length ||
        rows.some((row) => row.visibility === 'private' && row.ownerUserId !== userId))
        throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'A Signal Set does not exist or is not owned');
    return {
        publicSetIds: rows.filter((row) => row.visibility === 'public').map((row) => row.id),
        privateSetIds: rows.filter((row) => row.visibility === 'private').map((row) => row.id),
    };
}
