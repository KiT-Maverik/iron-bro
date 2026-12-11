import { randomUUID } from 'node:crypto';
import { and, asc, count, desc, eq, inArray, isNotNull, ne, sql } from 'drizzle-orm';
import {
    SignalSets_Table,
    SignalSetMembers_Table,
    Signals_Table,
    ReviewProfileSets_Table,
    signalSetScoreAverages,
} from '@iron-bro/db/restricted';
import { SavePrivateSet_Input_Schema } from '@iron-bro/contracts/mcp';
import {
    ListOwnedSignalSets_Input_Schema,
    SaveOwnedSignalSet_Input_Schema,
    OwnedSignalSetSignals_Input_Schema,
} from '@iron-bro/contracts/api';
import type {
    GetPrivateSets_Input,
    SavePrivateSet_Input,
    DeletePrivateSet_Input,
    GetPrivateSets_Output,
    SavePrivateSet_Output,
    DeletePrivateSet_Output,
} from '@iron-bro/contracts/mcp';
import type {
    ListOwnedSignalSets_Input,
    ListOwnedSignalSets_Output,
    SaveOwnedSignalSet_Input,
    SaveOwnedSignalSet_Output,
    OwnedSignalSet,
    OwnedSignalSetSignals_Input,
    OwnedSignalSetSignals_Output,
} from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { getContributionEntitlementInTransaction } from '../contribution/contribution.service.js';
import { signalSummaryProjection } from '../signals/signal.projection.js';
import { deriveSignalSetCoverage } from '../sets/setMetadata.js';

type SetRow = typeof SignalSets_Table.$inferSelect;

const privateProjection = (set: SetRow, signalIds?: string[]) => ({
    id: set.id,
    name: set.name,
    description: set.description,
    revision: set.revision,
    ...(signalIds ? { signalIds } : {}),
    createdAt: set.createdAt.toISOString(),
    updatedAt: set.updatedAt.toISOString(),
});
const ownedProjection = (set: SetRow, signalIds?: string[]): OwnedSignalSet => ({
    ...privateProjection(set, signalIds),
    visibility: set.visibility,
    type: 'community',
    // Slugs are routable only for public sets. Private set IDs remain owner-only.
    slug: set.visibility === 'public' ? set.slug : null,
});
async function memberIds(setId: string): Promise<string[]> {
    const rows = await db
        .select({ signalId: SignalSetMembers_Table.signalId })
        .from(SignalSetMembers_Table)
        .where(eq(SignalSetMembers_Table.setId, setId))
        .orderBy(asc(SignalSetMembers_Table.signalId));
    return rows.map(({ signalId }) => signalId);
}

/** MCP compatibility: list only the caller's private sets, never public community or editorial rows. */
export async function getPrivateSets(input: GetPrivateSets_Input, userId: string): Promise<GetPrivateSets_Output> {
    const where = and(
        eq(SignalSets_Table.ownerUserId, userId),
        eq(SignalSets_Table.visibility, 'private'),
        ...(input.setId ? [eq(SignalSets_Table.id, input.setId)] : []),
    );
    const rows = await db
        .select()
        .from(SignalSets_Table)
        .where(where)
        .orderBy(asc(SignalSets_Table.name), asc(SignalSets_Table.id));
    if (input.setId && !rows.length) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Private set not found');
    if (!input.setId) return { sets: rows.map((row) => privateProjection(row)) } satisfies GetPrivateSets_Output;
    return { sets: [privateProjection(rows[0]!, await memberIds(rows[0]!.id))] };
}

/** Owner-only paginated index of BOTH private and public (Community) contributions. */
export async function listOwnedSignalSets(
    raw: ListOwnedSignalSets_Input,
    userId: string,
): Promise<ListOwnedSignalSets_Output> {
    const input = ListOwnedSignalSets_Input_Schema.parse(raw);
    const where = and(
        eq(SignalSets_Table.ownerUserId, userId),
        ...(input.setId ? [eq(SignalSets_Table.id, input.setId)] : []),
    );
    const [rows, totals] = await Promise.all([
        db
            .select()
            .from(SignalSets_Table)
            .where(where)
            .orderBy(desc(SignalSets_Table.updatedAt), asc(SignalSets_Table.id))
            .limit(input.setId ? 1 : input.limit)
            .offset(input.setId ? 0 : (input.page ?? 1) * input.limit - input.limit),
        db.select({ value: count() }).from(SignalSets_Table).where(where),
    ]);
    if (input.setId && !rows.length) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
    const selectedIds = rows.map((row) => row.id);
    const members = selectedIds.length
        ? await db
              .select({
                  setId: SignalSetMembers_Table.setId,
                  category: Signals_Table.category,
                  areas: Signals_Table.areas,
              })
              .from(SignalSetMembers_Table)
              .innerJoin(Signals_Table, eq(Signals_Table.id, SignalSetMembers_Table.signalId))
              .where(inArray(SignalSetMembers_Table.setId, selectedIds))
        : [];
    const coverage = new Map<string, typeof members>();
    for (const member of members) {
        const collection = coverage.get(member.setId) ?? [];
        collection.push(member);
        coverage.set(member.setId, collection);
    }
    return {
        sets: await Promise.all(
            rows.map(async (row) => {
                const memberRows = coverage.get(row.id) ?? [];
                const facets = deriveSignalSetCoverage(memberRows);
                return {
                    ...ownedProjection(row, input.setId ? await memberIds(row.id) : undefined),
                    signalCount: memberRows.length,
                    categories: facets.categories.map(({ category }) => category),
                    areas: facets.areas,
                };
            }),
        ),
        totalCount: totals[0]?.value ?? 0,
    };
}

/** One owner-scoped write path across private/public, with revision CAS and atomic members. */
export async function saveOwnedSignalSet(
    raw: SaveOwnedSignalSet_Input,
    userId: string,
    privateOnly = false,
): Promise<SaveOwnedSignalSet_Output> {
    const input = SaveOwnedSignalSet_Input_Schema.parse(raw);
    if (Boolean(input.setId) !== Boolean(input.expectedRevision))
        throw new McpHttpError(400, 'INVALID_ARGUMENTS', 'Updates require setId and expectedRevision');
    const unique = [...new Set(input.signalIds)];
    if (unique.length !== input.signalIds.length)
        throw new McpHttpError(400, 'INVALID_ARGUMENTS', 'Duplicate signal IDs');

    return db.transaction(
        async (tx) => {
            // Lock the account before set rows, preserving contribution admission lock ordering.
            const entitlement = await getContributionEntitlementInTransaction(tx, userId);
            const [existing] = input.setId
                ? await tx
                      .select()
                      .from(SignalSets_Table)
                      .where(and(eq(SignalSets_Table.id, input.setId), eq(SignalSets_Table.ownerUserId, userId)))
                      .for('update')
                      .limit(1)
                : [];
            if (input.setId && (!existing || (privateOnly && existing.visibility !== 'private')))
                throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
            if (
                (input.visibility === 'private' || existing?.visibility === 'private') &&
                !entitlement.capabilities['private-set:write']
            )
                throw new McpHttpError(403, 'CONTRIBUTION_RESTRICTED', 'Private set write requires The High Ground');
            if (existing && existing.revision !== input.expectedRevision)
                throw new McpHttpError(409, 'STALE_SET_REVISION', 'Set changed; reload and retry');
            if (existing && input.visibility === 'private' && existing.visibility === 'public') {
                // Other owners may have saved a public Community set in their
                // Review Profiles. The DB trigger also guards the concurrent race.
                const [foreignLink] = await tx
                    .select({ profileId: ReviewProfileSets_Table.reviewProfileId })
                    .from(ReviewProfileSets_Table)
                    .where(and(
                        eq(ReviewProfileSets_Table.setId, existing.id),
                        ne(ReviewProfileSets_Table.userId, userId),
                    ))
                    .limit(1);
                if (foreignLink)
                    throw new McpHttpError(409, 'SIGNAL_SET_IN_USE',
                        'This public set is used by other Review Profiles. It cannot be made private yet');
            }


            const [nameConflict] = await tx
                .select({ id: SignalSets_Table.id })
                .from(SignalSets_Table)
                .where(and(eq(SignalSets_Table.ownerUserId, userId), eq(SignalSets_Table.name, input.name)))
                .limit(1);
            if (nameConflict && nameConflict.id !== existing?.id)
                throw new McpHttpError(409, 'SIGNAL_SET_NAME_CONFLICT', 'You already own a set with this name');

            if (unique.length) {
                const published = await tx
                    .select({ id: Signals_Table.id })
                    .from(Signals_Table)
                    .where(and(inArray(Signals_Table.id, unique), isNotNull(Signals_Table.publishedRevisionId)));
                if (published.length !== unique.length)
                    throw new McpHttpError(
                        400,
                        'UNKNOWN_SIGNAL',
                        'Sets can contain only existing published signal IDs',
                    );
            }

            let saved: SetRow | undefined;
            if (existing) {
                [saved] = await tx
                    .update(SignalSets_Table)
                    .set({
                        name: input.name,
                        description: input.description ?? null,
                        visibility: input.visibility,
                        type: 'community',
                        revision: sql`${SignalSets_Table.revision} + 1`,
                    })
                    .where(
                        and(
                            eq(SignalSets_Table.id, existing.id),
                            eq(SignalSets_Table.ownerUserId, userId),
                            eq(SignalSets_Table.revision, input.expectedRevision!),
                        ),
                    )
                    .returning();
                if (!saved) throw new McpHttpError(409, 'STALE_SET_REVISION', 'Set changed; reload and retry');
                await tx.delete(SignalSetMembers_Table).where(eq(SignalSetMembers_Table.setId, saved.id));
            } else {
                const id = randomUUID();
                [saved] = await tx
                    .insert(SignalSets_Table)
                    .values({
                        id,
                        slug: `community-${id}`,
                        ownerUserId: userId,
                        type: 'community',
                        visibility: input.visibility,
                        name: input.name,
                        description: input.description ?? null,
                    })
                    .returning();
            }
            if (!saved) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not save signal set');
            if (unique.length)
                await tx
                    .insert(SignalSetMembers_Table)
                    .values(unique.map((signalId) => ({ setId: saved.id, signalId })));
            // The scores update also advances updatedAt via Drizzle's $onUpdate.
            // Return the FINAL persisted row, not the stale result of the first write.
            const [finalSet] = await tx
                .update(SignalSets_Table)
                .set(signalSetScoreAverages())
                .where(eq(SignalSets_Table.id, saved.id))
                .returning();
            if (!finalSet) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not update signal set scores');
            return {
                set: { ...ownedProjection(finalSet), signalIds: [...unique].sort() },
            } satisfies SaveOwnedSignalSet_Output;
        },
        { isolationLevel: 'read committed' },
    );
}

/** Existing MCP tool always writes a PRIVATE set; it cannot publish public entries. */
export async function savePrivateSet(raw: SavePrivateSet_Input, userId: string): Promise<SavePrivateSet_Output> {
    const input = SavePrivateSet_Input_Schema.parse(raw);
    const result = await saveOwnedSignalSet({ ...input, visibility: 'private' }, userId, true);
    const set = result.set;
    return {
        set: {
            id: set.id,
            name: set.name,
            description: set.description,
            revision: set.revision,
            signalIds: set.signalIds,
            createdAt: set.createdAt,
            updatedAt: set.updatedAt,
        },
    } satisfies SavePrivateSet_Output;
}

export async function deleteOwnedSignalSet(
    setId: string,
    userId: string,
    privateOnly = false,
): Promise<{ deleted: true }> {
    return db.transaction(
        async (tx) => {
            const entitlement = await getContributionEntitlementInTransaction(tx, userId);
            const [owned] = await tx
                .select({ id: SignalSets_Table.id, visibility: SignalSets_Table.visibility })
                .from(SignalSets_Table)
                .where(and(eq(SignalSets_Table.id, setId), eq(SignalSets_Table.ownerUserId, userId)))
                .for('update')
                .limit(1);
            if (!owned || (privateOnly && owned.visibility !== 'private'))
                throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
            if (owned.visibility === 'private' && !entitlement.capabilities['private-set:write'])
                throw new McpHttpError(403, 'CONTRIBUTION_RESTRICTED', 'Private set write requires The High Ground');
            const [linked] = await tx
                .select({ profileId: ReviewProfileSets_Table.reviewProfileId })
                .from(ReviewProfileSets_Table)
                .where(eq(ReviewProfileSets_Table.setId, setId))
                .limit(1);
            if (linked)
                throw new McpHttpError(409, 'SIGNAL_SET_IN_USE',
                    'Remove this Signal Set from Review Profiles before deleting it');

            await tx
                .delete(SignalSets_Table)
                .where(and(eq(SignalSets_Table.id, owned.id), eq(SignalSets_Table.ownerUserId, userId)));
            return { deleted: true as const };
        },
        { isolationLevel: 'read committed' },
    );
}
export async function deletePrivateSet(
    input: DeletePrivateSet_Input,
    userId: string,
): Promise<DeletePrivateSet_Output> {
    return deleteOwnedSignalSet(input.setId, userId, true);
}

/** Detail list for an owned set, including private collections: never use public visitor filtering. */
export async function listOwnedSignalSetSignals(
    raw: OwnedSignalSetSignals_Input,
    userId: string,
): Promise<OwnedSignalSetSignals_Output> {
    const input = OwnedSignalSetSignals_Input_Schema.parse(raw);
    return db.transaction(
        async (tx) => {
            const [set] = await tx
                .select({ id: SignalSets_Table.id })
                .from(SignalSets_Table)
                .where(and(eq(SignalSets_Table.id, input.setId), eq(SignalSets_Table.ownerUserId, userId)))
                .limit(1);
            if (!set) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
            const where = and(eq(SignalSetMembers_Table.setId, input.setId), eq(SignalSets_Table.ownerUserId, userId));
            const [totals] = await tx
                .select({ totalCount: count() })
                .from(SignalSetMembers_Table)
                .innerJoin(SignalSets_Table, eq(SignalSets_Table.id, SignalSetMembers_Table.setId))
                .where(where);
            const rows = await tx
                .select(signalSummaryProjection)
                .from(SignalSetMembers_Table)
                .innerJoin(SignalSets_Table, eq(SignalSets_Table.id, SignalSetMembers_Table.setId))
                .innerJoin(Signals_Table, eq(Signals_Table.id, SignalSetMembers_Table.signalId))
                .where(where)
                .orderBy(asc(Signals_Table.category), asc(Signals_Table.index), asc(Signals_Table.id))
                .limit(input.limit)
                .offset(((input.page ?? 1) - 1) * input.limit);
            return {
                signals: rows.map((row) => ({ ...row, performance: null })),
                totalCount: totals?.totalCount ?? 0,
            } satisfies OwnedSignalSetSignals_Output;
        },
        { isolationLevel: 'repeatable read', accessMode: 'read only' },
    );
}
