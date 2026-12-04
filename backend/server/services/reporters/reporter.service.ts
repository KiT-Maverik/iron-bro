import { and, asc, count, countDistinct, desc, eq } from 'drizzle-orm';
import { ReporterProfiles_Table, Signals_Table } from '@iron-bro/db/restricted';
import { GetReporter_Input_Schema, ListReporters_Input_Schema } from '@iron-bro/contracts/api';
import type {
    GetReporter_Input,
    ListReporters_Input,
    GetReporter_Output,
    ListReporters_Output,
} from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { signalSummaryProjection } from '../signals/signal.projection.js';

const publishedSignalCount = count(Signals_Table.id);

const publicReporterColumns = {
    id: ReporterProfiles_Table.publicId,
    firstName: ReporterProfiles_Table.firstName,
    lastName: ReporterProfiles_Table.lastName,
    linkedinId: ReporterProfiles_Table.linkedinId,
    publishedSignalCount,
} as const;

/** Group only published, explicitly account-linked signals. */
const publicReporters = () =>
    db
        .select(publicReporterColumns)
        .from(ReporterProfiles_Table)
        .innerJoin(Signals_Table, eq(Signals_Table.reporterUserId, ReporterProfiles_Table.userId))
        .where(eq(ReporterProfiles_Table.showOnLeaderboard, true))
        .groupBy(
            ReporterProfiles_Table.userId,
            ReporterProfiles_Table.publicId,
            ReporterProfiles_Table.firstName,
            ReporterProfiles_Table.lastName,
            ReporterProfiles_Table.linkedinId,
        );

export async function listPublicReporters(raw: ListReporters_Input): Promise<ListReporters_Output> {
    const input = ListReporters_Input_Schema.parse(raw);

    const [totals] = await db
        .select({ total: countDistinct(ReporterProfiles_Table.publicId) })
        .from(ReporterProfiles_Table)
        .innerJoin(Signals_Table, eq(Signals_Table.reporterUserId, ReporterProfiles_Table.userId))
        .where(eq(ReporterProfiles_Table.showOnLeaderboard, true));

    // Stable deterministic order for equal contribution counts, with a strict page bound.
    const reporters = await publicReporters()
        .orderBy(desc(publishedSignalCount), asc(ReporterProfiles_Table.publicId))
        .limit(input.limit + 1)
        .offset(input.offset);
    const hasMore = reporters.length > input.limit;
    return {
        reporters: reporters.slice(0, input.limit),
        total: totals?.total ?? 0,
        hasMore,
    } satisfies ListReporters_Output;
}

/** Non-consenting and unpublished profiles are indistinguishable from missing profiles. */
export async function getPublicReporter(raw: GetReporter_Input): Promise<GetReporter_Output | null> {
    const input = GetReporter_Input_Schema.parse(raw);
    const [profile] = await db
        .select({
            userId: ReporterProfiles_Table.userId,
            ...publicReporterColumns,
        })
        .from(ReporterProfiles_Table)
        .innerJoin(Signals_Table, eq(Signals_Table.reporterUserId, ReporterProfiles_Table.userId))
        .where(and(eq(ReporterProfiles_Table.publicId, input.id), eq(ReporterProfiles_Table.showOnLeaderboard, true)))
        .groupBy(
            ReporterProfiles_Table.userId,
            ReporterProfiles_Table.publicId,
            ReporterProfiles_Table.firstName,
            ReporterProfiles_Table.lastName,
            ReporterProfiles_Table.linkedinId,
        )
        .limit(1);

    if (!profile) return null;
    const rows = await db
        .select(signalSummaryProjection)
        .from(Signals_Table)
        .where(eq(Signals_Table.reporterUserId, profile.userId))
        .orderBy(desc(Signals_Table.createdAt), asc(Signals_Table.id))
        .limit(input.limit + 1)
        .offset(input.offset);

    // Enumerate the public projection rather than spreading an internal row.
    // A user/account identifier must never be serializable into this response.
    return {
        reporter: {
            id: profile.id,
            firstName: profile.firstName,
            lastName: profile.lastName,
            linkedinId: profile.linkedinId,
            publishedSignalCount: profile.publishedSignalCount,
        },
        signals: rows.slice(0, input.limit),
        hasMore: rows.length > input.limit,
    } satisfies GetReporter_Output;
}
