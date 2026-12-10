import { and, eq, gt, sql } from 'drizzle-orm';
import { ReviewProfiles_Table, Subscriptions_Table } from '@iron-bro/db/restricted';
import type { ReviewProfile_Select } from '@iron-bro/db/safe';
import type {
    GetReviewProfiles_Input,
    SaveReviewProfile_Input,
    GetReviewProfiles_Output,
    SaveReviewProfile_Output,
} from '@iron-bro/contracts/mcp';
import { SaveReviewProfile_Input_Schema, ReviewProfileConfig_Schema, parseStoredReviewProfileConfig } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { withContributionCapability } from '../contribution/contribution.service.js';

const toProfile = (row: ReviewProfile_Select, includeConfig: boolean) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    revision: row.revision,
    ...(includeConfig ? { config: parseStoredReviewProfileConfig(row.config) } : {}),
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
    // Read-after-downgrade is allowed for the owner; no public profile lookup.
    const rows = await db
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
        profiles: rows.map((row) => toProfile(row, Boolean(input.profileId))),
    } satisfies GetReviewProfiles_Output;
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
    return withContributionCapability(userId, 'review-profile:write', async (tx) => {
        if (!input.profileId) {
            const [inserted] = await tx
                .insert(ReviewProfiles_Table)
                .values({
                    userId,
                    name: input.name,
                    description: input.description ?? null,
                    config: input.config,
                })
                .returning();
            if (!inserted) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Review Profile was not saved');
            return {
                profile: { ...toProfile(inserted, false), config: ReviewProfileConfig_Schema.parse(inserted.config) },
            } satisfies SaveReviewProfile_Output;
        }
        // The CAS revision check is atomic and prevents accidental overwrites.
        const [updated] = await tx
            .update(ReviewProfiles_Table)
            .set({
                name: input.name,
                description: input.description ?? null,
                config: input.config,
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
        if (updated)
            return {
                profile: { ...toProfile(updated, false), config: ReviewProfileConfig_Schema.parse(updated.config) },
            } satisfies SaveReviewProfile_Output;
        const [existing] = await tx
            .select({ id: ReviewProfiles_Table.id })
            .from(ReviewProfiles_Table)
            .where(and(eq(ReviewProfiles_Table.id, input.profileId), eq(ReviewProfiles_Table.userId, userId)))
            .limit(1);
        if (!existing) throw new McpHttpError(404, 'REVIEW_PROFILE_NOT_FOUND', 'Review Profile not found');
        throw new McpHttpError(
            409,
            'STALE_PROFILE_REVISION',
            'Profile changed since it was loaded; reload and retry with the latest revision',
        );
    });
}
