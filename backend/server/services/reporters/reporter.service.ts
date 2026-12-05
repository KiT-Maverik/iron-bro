import { and, asc, count, countDistinct, desc, eq, sql } from 'drizzle-orm';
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
const personalDisclosureAllowed = sql`${ReporterProfiles_Table.personalIdentityConsentAt} IS NOT NULL`;
const publicReporterColumns = {
    id: ReporterProfiles_Table.publicId,
    displayName: ReporterProfiles_Table.displayName,
    identityType: ReporterProfiles_Table.identityType,
    // Existing legal-name records remain stored, but legacy NULL consent
    // MUST NOT disclose their names or LinkedIn through public endpoints.
    firstName: sql<
        string | null
    >`CASE WHEN ${personalDisclosureAllowed} THEN ${ReporterProfiles_Table.firstName} ELSE NULL END`,
    lastName: sql<
        string | null
    >`CASE WHEN ${personalDisclosureAllowed} THEN ${ReporterProfiles_Table.lastName} ELSE NULL END`,
    linkedinId: sql<
        string | null
    >`CASE WHEN ${personalDisclosureAllowed} THEN ${ReporterProfiles_Table.linkedinId} ELSE NULL END`,
    publishedSignalCount,
} as const;

/** Only explicitly public signal proposals, never private review reports. */
const publicReporters = () =>
    db
        .select(publicReporterColumns)
        .from(ReporterProfiles_Table)
        .innerJoin(Signals_Table, eq(Signals_Table.reporterUserId, ReporterProfiles_Table.userId))
        .where(eq(ReporterProfiles_Table.showOnLeaderboard, true))
        .groupBy(
            ReporterProfiles_Table.userId,
            ReporterProfiles_Table.publicId,
            ReporterProfiles_Table.displayName,
            ReporterProfiles_Table.identityType,
            ReporterProfiles_Table.firstName,
            ReporterProfiles_Table.lastName,
            ReporterProfiles_Table.linkedinId,
            ReporterProfiles_Table.personalIdentityConsentAt,
        );

export async function listPublicReporters(raw: ListReporters_Input): Promise<ListReporters_Output> {
    const input = ListReporters_Input_Schema.parse(raw);
    const [totals] = await db
        .select({ total: countDistinct(ReporterProfiles_Table.publicId) })
        .from(ReporterProfiles_Table)
        .innerJoin(Signals_Table, eq(Signals_Table.reporterUserId, ReporterProfiles_Table.userId))
        .where(eq(ReporterProfiles_Table.showOnLeaderboard, true));

    const reporters = await publicReporters()
        .orderBy(desc(publishedSignalCount), asc(ReporterProfiles_Table.publicId))
        .limit(input.limit + 1)
        .offset(input.offset);
    return {
        reporters: reporters.slice(0, input.limit),
        total: totals?.total ?? 0,
        hasMore: reporters.length > input.limit,
    };
}

export async function getPublicReporter(raw: GetReporter_Input): Promise<GetReporter_Output | null> {
    const input = GetReporter_Input_Schema.parse(raw);
    const [profile] = await db
        .select({ userId: ReporterProfiles_Table.userId, ...publicReporterColumns })
        .from(ReporterProfiles_Table)
        .innerJoin(Signals_Table, eq(Signals_Table.reporterUserId, ReporterProfiles_Table.userId))
        .where(and(eq(ReporterProfiles_Table.publicId, input.id), eq(ReporterProfiles_Table.showOnLeaderboard, true)))
        .groupBy(
            ReporterProfiles_Table.userId,
            ReporterProfiles_Table.publicId,
            ReporterProfiles_Table.displayName,
            ReporterProfiles_Table.identityType,
            ReporterProfiles_Table.firstName,
            ReporterProfiles_Table.lastName,
            ReporterProfiles_Table.linkedinId,
            ReporterProfiles_Table.personalIdentityConsentAt,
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

    // Explicit projection prevents accidental leakage of account IDs/joins.
    const reporter = {
        id: profile.id,
        displayName: profile.displayName,
        identityType: profile.identityType,
        firstName: profile.firstName,
        lastName: profile.lastName,
        linkedinId: profile.linkedinId,
        publishedSignalCount: profile.publishedSignalCount,
    };
    return { reporter, signals: rows.slice(0, input.limit), hasMore: rows.length > input.limit };
}
