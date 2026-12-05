import { and, asc, count, eq, gt, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
    PrivateSignalSets_Table,
    ReviewProfiles_Table,
    SignalSets_Table,
    Signals_Table,
    Subscriptions_Table,
} from '@iron-bro/db/restricted';
import { McpSignalQuery_Schema, ReviewProfileConfig_Schema, type McpSignalQuery } from '@iron-bro/contracts/mcp';
import type { SearchReviewProfileSignals_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { requireActivePremium } from '../mcp/reviewProfile.service.js';
import { resolveSignalFilters, type ReviewProfileFilters } from '../mcp/resolveSignalFilters.js';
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
    return retryConsistentSelection(() =>
        db.transaction(
            async (tx) => {
                let premiumVerified = false;
                const verifyPremium = async () => {
                    if (premiumVerified) return;
                    await requireActivePremium(userId, tx as unknown as typeof db);
                    premiumVerified = true;
                };

                let savedProfile: typeof ReviewProfiles_Table.$inferSelect | undefined;
                if (input.reviewProfileId) {
                    await verifyPremium();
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
                const storedConfig = savedProfile ? ReviewProfileConfig_Schema.parse(savedProfile.config) : undefined;
                const defaults = storedConfig
                    ? ({ ...storedConfig, size: storedConfig.defaultSize } satisfies ReviewProfileFilters)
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
                    !(savedProfile && hasStackFilters)
                )
                    throw new McpHttpError(
                        400,
                        'FILTER_REQUIRED',
                        'Choose signalId, category, area, setId or a profile with stack filters',
                    );

                let privateSetId: string | null = null;
                if (effective.setId) {
                    const [publicSet] = await tx
                        .select({ id: SignalSets_Table.id })
                        .from(SignalSets_Table)
                        .where(eq(SignalSets_Table.id, effective.setId))
                        .limit(1);
                    if (!publicSet) {
                        if (!z.uuid().safeParse(effective.setId).success)
                            throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
                        const [privateSet] = await tx
                            .select({ id: PrivateSignalSets_Table.id })
                            .from(PrivateSignalSets_Table)
                            .where(
                                and(
                                    eq(PrivateSignalSets_Table.id, effective.setId),
                                    eq(PrivateSignalSets_Table.userId, userId),
                                ),
                            )
                            .limit(1);
                        if (!privateSet) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
                        await verifyPremium();
                        privateSetId = privateSet.id;
                    }
                }

                if (!premiumVerified) {
                    const [subscription] = await tx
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
                    premiumVerified = Boolean(subscription);
                }
                const thresholds = premiumVerified
                    ? await readPremiumThresholds(tx as unknown as typeof db, userId)
                    : undefined;
                const filters = {
                    ...effective,
                    ...(savedProfile ? { profileFingerprint: `${savedProfile.id}:${savedProfile.revision}` } : {}),
                    ...(thresholds ? { thresholdPolicyFingerprint: `${userId}:${thresholds.revision}` } : {}),
                };
                const after = readSignalCursor(filters);
                const predicates = [
                    ...buildSignalPredicates(effective, privateSetId),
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
                    .limit((effective.size ?? 10) + 1);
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
