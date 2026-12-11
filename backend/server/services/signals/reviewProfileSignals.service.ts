import { and, asc, count, eq, sql } from 'drizzle-orm';
import {
    ReviewProfiles_Table,
    Signals_Table,
    defaultReviewBatchSize,
} from '@iron-bro/db/restricted';
import { McpSignalQuery_Schema, type McpSignalQuery } from '@iron-bro/contracts/mcp';
import type { SearchReviewProfileSignals_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { getContributionEntitlement } from '../contribution/contribution.service.js';
import { resolveSignalFilters, type ReviewProfileFilters } from '../mcp/resolveSignalFilters.js';
import { resolveSelectedSignalSets } from '../mcp/resolveSignalSets.js';
import { loadReviewProfileSelection } from '../mcp/reviewProfile.service.js';
import { createSignalPage, readSignalCursor } from '../mcp/signalCursor.js';
import { buildSignalPredicates } from '../mcp/signalPredicates.js';
import { buildThresholdPredicates, readPremiumThresholds } from '../mcp/thresholdSelection.js';
import { retryConsistentSelection } from '../mcp/selectionSnapshot.js';
import { signalSummaryProjection } from './signal.projection.js';

/**
 * Authenticated read-only signal search. Premium owners get their saved policy
 * without changing public catalog behavior; Free owners retain plain search.
 * No delivery, review check or statistic is written by this operation.
 */
export async function listReviewProfileSignals(
    raw: McpSignalQuery,
    userId: string,
): Promise<SearchReviewProfileSignals_Output> {
    const input = McpSignalQuery_Schema.parse(raw);
    const access = await getContributionEntitlement(userId);
    return retryConsistentSelection(() =>
        db.transaction(
            async (tx) => {
                const verifySavedProfileAccess = () => {
                    if (!access.capabilities['signals:use-saved-profile'])
                        throw new McpHttpError(
                            403,
                            'CONTRIBUTION_RESTRICTED',
                            'Saved-profile selection is temporarily restricted',
                        );
                };

                let savedProfile: typeof ReviewProfiles_Table.$inferSelect | undefined;
                if (input.reviewProfileId) {
                    verifySavedProfileAccess();
                    [savedProfile] = await tx
                        .select()
                        .from(ReviewProfiles_Table)
                        .where(
                            and(
                                eq(ReviewProfiles_Table.id, input.reviewProfileId),
                                eq(ReviewProfiles_Table.userId, userId),
                            ),
                        )
                        .limit(1);
                    if (!savedProfile)
                        throw new McpHttpError(404, 'REVIEW_PROFILE_NOT_FOUND', 'Review Profile not found');
                }
                const profileSelection = savedProfile
                    ? await loadReviewProfileSelection(tx as unknown as typeof db, savedProfile)
                    : undefined;
                const storedConfig = profileSelection?.config;
                const defaults = storedConfig
                    ? ({ ...storedConfig, size: storedConfig.defaultBatchSize } satisfies ReviewProfileFilters)
                    : undefined;
                const { effective, includeEffectiveFilters } = resolveSignalFilters(input, defaults);
                const hasStackFilters = Boolean(
                    effective.architectureStyles?.length ||
                    Object.values(effective.projectContext ?? {}).some((value) => Array.isArray(value) && value.length),
                );
                if (
                    !effective.signalId &&
                    !effective.category &&
                    !effective.area &&
                    !effective.setId &&
                    !effective.categories?.length &&
                    !effective.areas?.length &&
                    !effective.setIds?.length &&
                    !(savedProfile && hasStackFilters)
                )
                    throw new McpHttpError(
                        400,
                        'FILTER_REQUIRED',
                        'Choose signalId, category, area, setId or a profile with stack filters',
                    );

                const selectedSetIds = effective.setIds ?? (effective.setId ? [effective.setId] : []);
                const privateSetIds = savedProfile && input.setIds === undefined && input.setId === undefined
                    ? profileSelection!.privateSetIds
                    : (await resolveSelectedSignalSets(
                        tx as unknown as typeof db, userId, selectedSetIds,
                    )).privateSetIds;
                if (privateSetIds.length) verifySavedProfileAccess();

                const thresholds = access.capabilities['signals:use-thresholds']
                    ? await readPremiumThresholds(tx as unknown as typeof db, userId)
                    : undefined;
                const filters = {
                    ...effective,
                    ...(savedProfile ? { profileFingerprint: `${savedProfile.id}:${savedProfile.revision}` } : {}),
                    ...(thresholds ? { thresholdPolicyFingerprint: `${userId}:${thresholds.revision}` } : {}),
                };
                const after = readSignalCursor(filters);
                const predicates = [
                    ...buildSignalPredicates(effective, privateSetIds),
                    ...buildThresholdPredicates(thresholds?.rules ?? []),
                ];
                const [totals] = await tx
                    .select({ totalMatches: count() })
                    .from(Signals_Table)
                    .where(and(...predicates));
                const rows = await tx
                    .select(signalSummaryProjection)
                    .from(Signals_Table)
                    .where(
                        and(
                            ...predicates,
                            ...(after
                                ? [
                                      sql`(${Signals_Table.category}, ${Signals_Table.index}, ${Signals_Table.id})
                             > (${after.category}::signal_primary_category, ${after.index}, ${after.id}::uuid)`,
                                  ]
                                : []),
                        ),
                    )
                    .orderBy(asc(Signals_Table.category), asc(Signals_Table.index), asc(Signals_Table.id))
                    .limit((effective.size ?? defaultReviewBatchSize) + 1);
                const { signals, pagination } = createSignalPage(filters, rows, totals?.totalMatches ?? 0);
                const { cursor: _cursor, ...expanded } = effective;
                return {
                    signals,
                    totalCount: pagination.totalMatches,
                    nextCursor: pagination.nextCursor,
                    ...(thresholds ? { thresholds } : {}),
                    ...(includeEffectiveFilters ? { effectiveFilters: expanded } : {}),
                } satisfies SearchReviewProfileSignals_Output;
            },
            { isolationLevel: 'repeatable read' },
        ),
    );
}
