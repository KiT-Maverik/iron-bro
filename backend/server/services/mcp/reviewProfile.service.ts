import { and, eq, gt, or, sql } from 'drizzle-orm';
import {
    ReviewProfiles_Table,
    ReviewProfileSets_Table,
    SignalSets_Table,
    Subscriptions_Table,
    Signals_Table,
    technologyFacetKeys,
} from '@iron-bro/db/restricted';
import type { ReviewProfile_Select, ReviewProfileConfig, TechnologyFacetKey } from '@iron-bro/db/safe';
import type {
    GetReviewProfiles_Input,
    SaveReviewProfile_Input,
    GetReviewProfiles_Output,
    SaveReviewProfile_Output,
} from '@iron-bro/contracts/mcp';
import { SaveReviewProfile_Input_Schema, ReadReviewProfileConfig_Schema } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { withContributionCapability } from '../contribution/contribution.service.js';
import { resolveSelectedSignalSets } from './resolveSignalSets.js';

const persistedFacet = (value: string[] | 'withheld' | undefined): string[] =>
    value === 'withheld' ? ['withheld'] : (value ?? []);

const toDbConfig = (config: ReviewProfileConfig) => ({
    categories: config.categories ?? [],
    areas: config.areas ?? [],
    architectureStyles: config.architectureStyles ?? [],
    languages: persistedFacet(config.projectContext?.languages),
    frameworks: persistedFacet(config.projectContext?.frameworks),
    runtimes: persistedFacet(config.projectContext?.runtimes),
    ecosystems: persistedFacet(config.projectContext?.ecosystems),
    tools: persistedFacet(config.projectContext?.tools),
    agentEnvironments: persistedFacet(config.projectContext?.agentEnvironments),
    defaultMode: config.defaultMode ?? null,
    defaultBatchSize: config.defaultBatchSize ?? null,
});

/** Map only the selected, validated relational columns back to the public MCP shape. */
export function reviewProfileConfigFromRow(row: ReviewProfile_Select, setIds: string[]): ReviewProfileConfig {
    const projectContext: Record<string, string[] | 'withheld'> = {};
    for (const key of technologyFacetKeys) {
        const values = row[key];
        if (values.length) {
            projectContext[key] = values.length === 1 && values[0] === 'withheld' ? 'withheld' : values;
        }
    }
    return ReadReviewProfileConfig_Schema.parse({
        ...(row.categories.length ? { categories: row.categories } : {}),
        ...(row.areas.length ? { areas: row.areas } : {}),
        ...(setIds.length ? { setIds } : {}),
        ...(row.architectureStyles.length ? { architectureStyles: row.architectureStyles } : {}),
        ...(Object.keys(projectContext).length ? { projectContext } : {}),
        ...(row.defaultMode ? { defaultMode: row.defaultMode } : {}),
        ...(row.defaultBatchSize ? { defaultBatchSize: row.defaultBatchSize } : {}),
    });
}

export async function loadReviewProfileSelection(
    executor: typeof db,
    row: ReviewProfile_Select,
): Promise<{ config: ReviewProfileConfig; privateSetIds: string[] }> {
    const links = await executor
        .select({ setId: ReviewProfileSets_Table.setId, visibility: SignalSets_Table.visibility })
        .from(ReviewProfileSets_Table)
        .innerJoin(SignalSets_Table, eq(SignalSets_Table.id, ReviewProfileSets_Table.setId))
        .where(eq(ReviewProfileSets_Table.reviewProfileId, row.id));
    const setIds = links.map((link) => link.setId).sort();
    return {
        config: reviewProfileConfigFromRow(row, setIds),
        privateSetIds: links.filter((link) => link.visibility === 'private').map((link) => link.setId),
    };
}

export async function loadReviewProfileConfig(
    executor: typeof db,
    row: ReviewProfile_Select,
): Promise<ReviewProfileConfig> {
    return (await loadReviewProfileSelection(executor, row)).config;
}

const toProfile = (row: ReviewProfile_Select, config?: ReviewProfileConfig) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    revision: row.revision,
    ...(config ? { config } : {}),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
});

export async function requireActivePremium(userId: string, executor: typeof db = db): Promise<void> {
    const [sub] = await executor
        .select({ id: Subscriptions_Table.id })
        .from(Subscriptions_Table)
        .where(
            and(
                eq(Subscriptions_Table.userId, userId),
                eq(Subscriptions_Table.status, 'active'),
                gt(Subscriptions_Table.currentPeriodEnd, new Date()),
            ),
        )
        .limit(1);
    if (!sub) throw new McpHttpError(403, 'PREMIUM_REQUIRED', 'Verified Premium entitlement required');
}

export async function getReviewProfiles(
    input: GetReviewProfiles_Input,
    userId: string,
): Promise<GetReviewProfiles_Output> {
    return db.transaction(
        async (tx) => {
            const rows = await tx
                .select()
                .from(ReviewProfiles_Table)
                .where(
                    and(
                        eq(ReviewProfiles_Table.userId, userId),
                        ...(input.profileId ? [eq(ReviewProfiles_Table.id, input.profileId)] : []),
                    ),
                )
                .orderBy(ReviewProfiles_Table.name);
            if (input.profileId && !rows.length)
                throw new McpHttpError(404, 'REVIEW_PROFILE_NOT_FOUND', 'Review Profile not found');
            return {
                profiles: await Promise.all(
                    rows.map(async (row) =>
                        toProfile(
                            row,
                            input.profileId
                                ? await loadReviewProfileConfig(tx as unknown as typeof db, row)
                                : undefined,
                        ),
                    ),
                ),
            } satisfies GetReviewProfiles_Output;
        },
        { isolationLevel: 'repeatable read' },
    );
}

export async function saveReviewProfile(
    raw: SaveReviewProfile_Input,
    userId: string,
): Promise<SaveReviewProfile_Output> {
    const input = SaveReviewProfile_Input_Schema.parse(raw);
    if (Boolean(input.profileId) !== Boolean(input.expectedRevision)) {
        throw new McpHttpError(
            400,
            'INVALID_PROFILE_CONFIGURATION',
            'Updating a profile requires its expected revision; creating one forbids a revision',
        );
    }
    const listedFacets = [
        input.config.architectureStyles,
        ...technologyFacetKeys.map((key) => input.config.projectContext?.[key]),
    ];
    for (const facet of listedFacets) {
        if (!Array.isArray(facet)) continue;
        const normalized = facet.map((value) => value.trim().toLowerCase());
        if (
            new Set(normalized).size !== normalized.length ||
            normalized.includes('withheld') ||
            (normalized.includes('agnostic') && normalized.length > 1)
        )
            throw new McpHttpError(
                400,
                'INVALID_PROFILE_CONFIGURATION',
                'Technology lists must be unique; withheld is a scalar and agnostic must be exclusive',
            );
    }
    const setIds = input.config.setIds ?? [];
    if (
        new Set(setIds).size !== setIds.length ||
        new Set(input.config.categories ?? []).size !== (input.config.categories ?? []).length ||
        new Set(input.config.areas ?? []).size !== (input.config.areas ?? []).length
    )
        throw new McpHttpError(400, 'INVALID_PROFILE_CONFIGURATION', 'Duplicate filter values');

    return withContributionCapability(userId, 'review-profile:write', async (tx) => {
        await resolveSelectedSignalSets(tx as unknown as typeof db, userId, setIds);
        const data = toDbConfig(input.config);
        let saved: ReviewProfile_Select | undefined;
        if (!input.profileId) {
            [saved] = await tx
                .insert(ReviewProfiles_Table)
                .values({
                    userId,
                    name: input.name,
                    description: input.description ?? null,
                    ...data,
                })
                .returning();
        } else {
            [saved] = await tx
                .update(ReviewProfiles_Table)
                .set({
                    name: input.name,
                    description: input.description ?? null,
                    ...data,
                    revision: sql`${ReviewProfiles_Table.revision} + 1`,
                })
                .where(
                    and(
                        eq(ReviewProfiles_Table.id, input.profileId),
                        eq(ReviewProfiles_Table.userId, userId),
                        eq(ReviewProfiles_Table.revision, input.expectedRevision!),
                    ),
                )
                .returning();
            if (!saved) {
                const [existing] = await tx
                    .select({ id: ReviewProfiles_Table.id })
                    .from(ReviewProfiles_Table)
                    .where(and(eq(ReviewProfiles_Table.id, input.profileId), eq(ReviewProfiles_Table.userId, userId)))
                    .limit(1);
                if (!existing) throw new McpHttpError(404, 'REVIEW_PROFILE_NOT_FOUND', 'Review Profile not found');
                throw new McpHttpError(409, 'STALE_PROFILE_REVISION', 'Profile changed; reload and retry');
            }
            await tx.delete(ReviewProfileSets_Table).where(eq(ReviewProfileSets_Table.reviewProfileId, saved.id));
        }
        if (!saved) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Review Profile was not saved');
        const links = setIds.map((setId) => ({ reviewProfileId: saved!.id, userId, setId }));
        if (links.length) await tx.insert(ReviewProfileSets_Table).values(links);
        const config = reviewProfileConfigFromRow(saved, [...setIds].sort());
        return { profile: { ...toProfile(saved), config } } satisfies SaveReviewProfile_Output;
    });
}

/** Name lookup for the owner-only profile picker. IDs are stored, not display labels. */
export async function listReviewProfileSetOptions(userId: string) {
    const rows = await db
        .select({ id: SignalSets_Table.id, name: SignalSets_Table.name, visibility: SignalSets_Table.visibility })
        .from(SignalSets_Table)
        .where(or(eq(SignalSets_Table.visibility, 'public'), eq(SignalSets_Table.ownerUserId, userId)));
    return {
        sets: rows
            .map((set) => ({
                id: set.id,
                name: set.name,
                source: set.visibility,
            }))
            .sort((a, b) => a.name.localeCompare(b.name) || a.source.localeCompare(b.source)),
    };
}

/**
 * Read-only suggestions sourced exclusively from the public Signals catalog.
 * No private Review Profile data is inspected; facet identifiers are an enum,
 * and the search string is bound as a parameter (not SQL interpolation).
 */
export async function listReviewProfileTechnologyOptions(facet: TechnologyFacetKey, query: string) {
    const needle = query.trim().toLowerCase();
    const result = await db.execute<{ value: string }>(sql`
        SELECT matches.value
        FROM (
            SELECT lower(btrim(item.value)) AS normalized_value,
                   min(btrim(item.value)) AS value
            FROM ${Signals_Table}
            CROSS JOIN LATERAL unnest(${Signals_Table[facet]}) AS item(value)
            WHERE length(btrim(item.value)) BETWEEN 1 AND 128
              AND lower(btrim(item.value)) NOT IN ('withheld', 'agnostic')
              AND strpos(lower(btrim(item.value)), ${needle}) > 0
            GROUP BY lower(btrim(item.value))
        ) AS matches
        ORDER BY CASE WHEN starts_with(matches.normalized_value, ${needle}) THEN 0 ELSE 1 END,
                 matches.normalized_value
        LIMIT 20
    `);
    return { options: result.rows.map((row) => row.value) };
}
