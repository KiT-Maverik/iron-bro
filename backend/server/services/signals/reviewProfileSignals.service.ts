import { and, asc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
    PrivateSignalSets_Table,
    ReviewProfiles_Table,
    SignalSets_Table,
    Signals_Table,
} from '@iron-bro/db/restricted';
import { McpSignalQuery_Schema, ReviewProfileConfig_Schema, type McpSignalQuery } from '@iron-bro/contracts/mcp';
import type { SearchReviewProfileSignals_Output } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { requireActivePremium } from '../mcp/reviewProfile.service.js';
import { resolveSignalFilters, type ReviewProfileFilters } from '../mcp/resolveSignalFilters.js';
import { createSignalPage, readSignalCursor } from '../mcp/signalCursor.js';
import { buildSignalPredicates } from '../mcp/signalPredicates.js';
import { signalSummaryProjection } from './signal.projection.js';

/** Protected, read-only catalog search using the same canonical Review Profile resolution as delivery. */
export async function listReviewProfileSignals(
    raw: McpSignalQuery,
    userId: string,
): Promise<SearchReviewProfileSignals_Output> {
    const input = McpSignalQuery_Schema.parse(raw);
    let savedProfile: typeof ReviewProfiles_Table.$inferSelect | undefined;
    if (input.reviewProfileId) {
        // A private profile is never consulted from the unauthenticated visitor catalog.
        await requireActivePremium(userId);
        [savedProfile] = await db
            .select()
            .from(ReviewProfiles_Table)
            .where(and(eq(ReviewProfiles_Table.id, input.reviewProfileId), eq(ReviewProfiles_Table.userId, userId)))
            .limit(1);
        if (!savedProfile) throw new McpHttpError(404, 'REVIEW_PROFILE_NOT_FOUND', 'Review Profile not found');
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
    if (!effective.category && !effective.area && !effective.setId && !(savedProfile && hasStackFilters))
        throw new McpHttpError(400, 'FILTER_REQUIRED', 'Choose category, area, setId or a profile with stack filters');
    let privateSetId: string | null = null;
    if (effective.setId) {
        const [publicSet] = await db
            .select({ id: SignalSets_Table.id })
            .from(SignalSets_Table)
            .where(eq(SignalSets_Table.id, effective.setId))
            .limit(1);
        if (!publicSet) {
            if (!z.uuid().safeParse(effective.setId).success)
                throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
            const [privateSet] = await db
                .select({ id: PrivateSignalSets_Table.id })
                .from(PrivateSignalSets_Table)
                .where(and(eq(PrivateSignalSets_Table.id, effective.setId), eq(PrivateSignalSets_Table.userId, userId)))
                .limit(1);
            if (!privateSet) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
            await requireActivePremium(userId);
            privateSetId = privateSet.id;
        }
    }
    const filters = {
        ...effective,
        ...(savedProfile
            ? {
                  profileFingerprint: `${savedProfile.id}:${savedProfile.revision}`,
              }
            : {}),
    };
    const after = readSignalCursor(filters);
    const predicates = buildSignalPredicates(effective, privateSetId);
    const rows = await db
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
    const { signals, pagination } = createSignalPage(filters, rows, 0);
    const { cursor: _cursor, ...expanded } = effective;
    // No signal_deliveries, review_checks or delivery/statistics counter writes here.
    return {
        signals,
        nextCursor: pagination.nextCursor,
        ...(includeEffectiveFilters ? { effectiveFilters: expanded } : {}),
    } satisfies SearchReviewProfileSignals_Output;
}
