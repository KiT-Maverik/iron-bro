import { and, eq, inArray, sql } from 'drizzle-orm';
import { PrivateSignalSets_Table, PrivateSignalSetMembers_Table, ReviewProfileSets_Table, Signals_Table } from '@iron-bro/db/restricted';
import { SavePrivateSet_Input_Schema } from '@iron-bro/contracts/mcp';
import type {
    GetPrivateSets_Input,
    SavePrivateSet_Input,
    DeletePrivateSet_Input,
    GetPrivateSets_Output,
    SavePrivateSet_Output,
    DeletePrivateSet_Output,
} from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { withContributionCapability } from '../contribution/contribution.service.js';

type PrivateSet = typeof PrivateSignalSets_Table.$inferSelect;
const projection = (set: PrivateSet, signalIds?: string[]) => ({
    id: set.id,
    name: set.name,
    description: set.description,
    revision: set.revision,
    ...(signalIds ? { signalIds } : {}),
    createdAt: set.createdAt.toISOString(),
    updatedAt: set.updatedAt.toISOString(),
});
export async function getPrivateSets(input: GetPrivateSets_Input, userId: string): Promise<GetPrivateSets_Output> {
    // Read-after-downgrade remains owner-only. Public directory remains unchanged.
    const rows = await db
        .select()
        .from(PrivateSignalSets_Table)
        .where(
            and(
                eq(PrivateSignalSets_Table.userId, userId),
                ...(input.setId ? [eq(PrivateSignalSets_Table.id, input.setId)] : []),
            ),
        )
        .orderBy(PrivateSignalSets_Table.name);
    if (input.setId && !rows.length) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Private set not found');
    if (!input.setId) return { sets: rows.map((row) => projection(row)) } satisfies GetPrivateSets_Output;
    const members = await db
        .select({ signalId: PrivateSignalSetMembers_Table.signalId })
        .from(PrivateSignalSetMembers_Table)
        .where(eq(PrivateSignalSetMembers_Table.setId, input.setId))
        .orderBy(PrivateSignalSetMembers_Table.signalId);
    return {
        sets: [
            projection(
                rows[0]!,
                members.map((item) => item.signalId),
            ),
        ],
    } satisfies GetPrivateSets_Output;
}
export async function savePrivateSet(raw: SavePrivateSet_Input, userId: string): Promise<SavePrivateSet_Output> {
    const input = SavePrivateSet_Input_Schema.parse(raw);
    if (Boolean(input.setId) !== Boolean(input.expectedRevision))
        throw new McpHttpError(400, 'INVALID_ARGUMENTS', 'Updates require both setId and expectedRevision');
    const unique = [...new Set(input.signalIds)];
    if (unique.length !== input.signalIds.length)
        throw new McpHttpError(400, 'INVALID_ARGUMENTS', 'Duplicate signal IDs');
    return withContributionCapability(userId, 'private-set:write', async (tx) => {
        if (unique.length) {
            const existing = await tx
                .select({ id: Signals_Table.id })
                .from(Signals_Table)
                .where(inArray(Signals_Table.id, unique));
            if (existing.length !== unique.length)
                throw new McpHttpError(400, 'UNKNOWN_SIGNAL', 'Private sets may contain only published signal IDs');
        }
        let saved: PrivateSet | undefined;
        if (input.setId) {
            const [existing] = await tx
                .select()
                .from(PrivateSignalSets_Table)
                .where(and(eq(PrivateSignalSets_Table.id, input.setId), eq(PrivateSignalSets_Table.userId, userId)))
                .for('update')
                .limit(1);
            if (!existing) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Private set not found');
            if (existing.revision !== input.expectedRevision)
                throw new McpHttpError(409, 'STALE_SET_REVISION', 'Set changed; reload and retry');
            [saved] = await tx
                .update(PrivateSignalSets_Table)
                .set({
                    name: input.name,
                    description: input.description ?? null,
                    revision: sql`${PrivateSignalSets_Table.revision} + 1`,
                })
                .where(eq(PrivateSignalSets_Table.id, existing.id))
                .returning();
            await tx.delete(PrivateSignalSetMembers_Table).where(eq(PrivateSignalSetMembers_Table.setId, existing.id));
        } else {
            [saved] = await tx
                .insert(PrivateSignalSets_Table)
                .values({
                    userId,
                    name: input.name,
                    description: input.description ?? null,
                })
                .returning();
        }
        if (!saved) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not save private set');
        if (unique.length)
            await tx
                .insert(PrivateSignalSetMembers_Table)
                .values(unique.map((signalId) => ({ setId: saved.id, signalId })));
        return { set: { ...projection(saved), signalIds: [...unique].sort() } } satisfies SavePrivateSet_Output;
    });
}
export async function deletePrivateSet(
    input: DeletePrivateSet_Input,
    userId: string,
): Promise<DeletePrivateSet_Output> {
    return withContributionCapability(userId, 'private-set:write', async (tx) => {
        // Serialize deletion with link INSERT (FK KEY SHARE) and private-set updates.
        const [ownedSet] = await tx.select({ id: PrivateSignalSets_Table.id })
            .from(PrivateSignalSets_Table)
            .where(and(eq(PrivateSignalSets_Table.id, input.setId), eq(PrivateSignalSets_Table.userId, userId)))
            .for('update').limit(1);
        if (!ownedSet) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Private signal set not found');
        const [linked] = await tx.select({ profileId: ReviewProfileSets_Table.reviewProfileId })
            .from(ReviewProfileSets_Table)
            .where(eq(ReviewProfileSets_Table.privateSetId, input.setId))
            .limit(1);
        if (linked)
            throw new McpHttpError(409, 'SIGNAL_SET_IN_USE',
                'Remove this private Signal Set from your Review Profiles before deleting it');
        const [deleted] = await tx
            .delete(PrivateSignalSets_Table)
            .where(and(eq(PrivateSignalSets_Table.id, input.setId), eq(PrivateSignalSets_Table.userId, userId)))
            .returning({ id: PrivateSignalSets_Table.id });
        if (!deleted) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Private signal set not found');
        return { deleted: true as const };
    });
}
