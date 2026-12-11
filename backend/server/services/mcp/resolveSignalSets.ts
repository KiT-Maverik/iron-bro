import { and, eq, inArray } from 'drizzle-orm';
import { PrivateSignalSets_Table, SignalSets_Table } from '@iron-bro/db/restricted';
import type { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';

/**
 * Resolve a complete set union before selecting signals. An unknown or foreign
 * private set fails closed; every existing public/private set is FK-backed.
 * Operate in the same transaction/snapshot as the review selection.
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
    const publicRows = await executor
        .select({ id: SignalSets_Table.id })
        .from(SignalSets_Table)
        .where(inArray(SignalSets_Table.id, setIds));
    const publicSetIds = publicRows.map((row) => row.id);
    const remaining = setIds.filter((id) => !publicSetIds.includes(id));
    const privateRows = remaining.length
        ? await executor.select({ id: PrivateSignalSets_Table.id }).from(PrivateSignalSets_Table)
              .where(and(eq(PrivateSignalSets_Table.userId, userId), inArray(PrivateSignalSets_Table.id, remaining)))
        : [];
    const privateSetIds = privateRows.map((row) => row.id);
    if (publicSetIds.length + privateSetIds.length !== setIds.length)
        throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'A Signal Set does not exist or is not owned');
    return { publicSetIds, privateSetIds };
}
