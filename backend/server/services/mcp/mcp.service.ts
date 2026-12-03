import { and, asc, count, eq, gt, sql, type SQL } from 'drizzle-orm';
import {
    createReportRequiredError,
    ReviewChecks_Table,
    ReviewSessions_Table,
    SignalProposals_Table,
    Signals_Table,
    SignalStatistics_Table,
    Subscriptions_Table,
    Users_Table,
    ReporterProfiles_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    SignalSetStatistics_Table,
    syncReviewReportedState,
} from '@iron-bro/db/restricted';
import { technologyFacetKeys } from '@iron-bro/db/safe';
import {
    AddSignalApi_Response_Schema,
    GetSignalsApi_Response_Schema,
    GetSignalsPremiumApi_Response_Schema,
    ReportApi_Response_Schema,
} from '@iron-bro/contracts/api';
import type { AddSignalApi_Request, GetSignalsApi_Request, ReportApi_Request } from '@iron-bro/contracts/api';
import { AddSignal_Validation_Schema, Report_Validation_Schema } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { collectDeliveryIncrements, collectStatisticIncrements, selectUnreportedChecks } from './report-statistics.js';
import { createSignalPage, readSignalCursor } from './signalCursor.js';
import { getReporterProfilePresence } from '../reporterProfile/reporterProfile.service.js';

const projection = {
    id: Signals_Table.id,
    index: Signals_Table.index,
    code: sql<string>`${Signals_Table.category} || '-' || lpad(${Signals_Table.index}::text, greatest(length(${Signals_Table.index}::text), 3), '0')`,
    name: Signals_Table.name,
    summary: Signals_Table.summary,
    source: Signals_Table.source,
    category: Signals_Table.category,
    areas: Signals_Table.areas,
    architectureStyles: Signals_Table.architectureStyles,
    languages: Signals_Table.languages,
    frameworks: Signals_Table.frameworks,
    runtimes: Signals_Table.runtimes,
    ecosystems: Signals_Table.ecosystems,
    tools: Signals_Table.tools,
    agentEnvironments: Signals_Table.agentEnvironments,
    problem: Signals_Table.problem,
    consequences: Signals_Table.consequences,
    detection: Signals_Table.detection,
    remediation: Signals_Table.remediation,
    exceptions: Signals_Table.exceptions,
    supportingPublications: Signals_Table.supportingPublications,
    reporter: Signals_Table.reporter,
} as const;

/** DB filters are parameterized. Category and set membership can be intersected. */
const buildPredicates = (input: GetSignalsApi_Request): SQL[] => {
    const result: SQL[] = [];
    if (input.category) result.push(eq(Signals_Table.category, input.category));
    if (input.area) result.push(sql`${input.area} = ANY(${Signals_Table.areas})`);
    if (input.setId)
        result.push(sql`EXISTS (
    SELECT 1 FROM ${SignalSetMembers_Table}
    WHERE ${SignalSetMembers_Table.signalId} = ${Signals_Table.id}
    AND ${SignalSetMembers_Table.setId} = ${input.setId}::uuid
  )`);
    if (input.architectureStyles?.length) {
        result.push(sql`(${Signals_Table.architectureStyles} && ${input.architectureStyles}::text[]
      OR 'agnostic' = ANY(${Signals_Table.architectureStyles}))`);
    }
    const facets = input.projectContext;
    if (facets) {
        for (const key of technologyFacetKeys) {
            const values = facets[key];
            if (values === undefined || values === 'withheld' || values.length === 0) continue;
            const column = Signals_Table[key];
            const match = sql`${column} && ${values}::text[]`;
            result.push(
                key === 'languages' || key === 'frameworks' ? sql`(${match} OR 'agnostic' = ANY(${column}))` : match,
            );
        }
    }
    return result;
};

const checkIdentityExists = async (executor: typeof db, userId: string) => {
    const [user] = await executor
        .select({ id: Users_Table.id })
        .from(Users_Table)
        .where(eq(Users_Table.id, userId))
        .limit(1);
    if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP account is not provisioned');
};

export async function deliverSignals(input: GetSignalsApi_Request, userId: string, isPremium: boolean) {
    if (!input.category && !input.area && !input.setId) {
        throw new McpHttpError(400, 'FILTER_REQUIRED', 'Provide category, area, setId, or a combination');
    }
    // Validate the opaque cursor and its filter binding before touching the database.
    const after = readSignalCursor(input);
    // The check and delivery are one transaction; the partial unique index also guards racing free requests.
    return db.transaction(async (tx) => {
        const [user] = await tx
            .select({ id: Users_Table.id })
            .from(Users_Table)
            .where(eq(Users_Table.id, userId))
            .limit(1);
        if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP account is not provisioned');
        const [profile] = await tx
            .select({ userId: ReporterProfiles_Table.userId })
            .from(ReporterProfiles_Table)
            .where(eq(ReporterProfiles_Table.userId, userId))
            .limit(1);
        const hasReporterProfile = Boolean(profile);
        if (isPremium) {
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
            if (!subscription)
                throw new McpHttpError(403, 'PREMIUM_REQUIRED', 'Verified premium subscription required');
        } else {
            const [pending] = await tx
                .select()
                .from(ReviewSessions_Table)
                .where(
                    and(
                        eq(ReviewSessions_Table.userId, userId),
                        eq(ReviewSessions_Table.isPremium, false),
                        eq(ReviewSessions_Table.isReported, false),
                    ),
                )
                .limit(1);
            if (pending) {
                const checks = await tx
                    .select({
                        signalId: ReviewChecks_Table.signalId,
                        checkStatus: ReviewChecks_Table.checkStatus,
                        name: Signals_Table.name,
                        summary: Signals_Table.summary,
                    })
                    .from(ReviewChecks_Table)
                    .innerJoin(Signals_Table, eq(ReviewChecks_Table.signalId, Signals_Table.id))
                    .where(eq(ReviewChecks_Table.reviewSessionId, pending.id));
                const pendingChecks = checks.filter((c) => c.checkStatus === 'served');
                const details = createReportRequiredError({
                    requestId: pending.id,
                    totalChecks: checks.length,
                    pendingChecks: pendingChecks.map((c) => ({
                        signalId: c.signalId,
                        name: c.name,
                        summary: c.summary,
                    })),
                    missingProjectContext: technologyFacetKeys.filter((k) => !(k in pending.projectContext)),
                    missingCompany: pending.company === null,
                    hasReporterProfile,
                });
                throw new McpHttpError(409, 'REPORT_REQUIRED', details.message, details);
            }
        }

        if (input.setId) {
            const [set] = await tx
                .select({ id: SignalSets_Table.id })
                .from(SignalSets_Table)
                .where(eq(SignalSets_Table.id, input.setId))
                .limit(1);
            if (!set)
                throw new McpHttpError(404, 'SET_NOT_FOUND', 'Signal set not found; call get_sets to discover IDs');
        }
        const predicates = buildPredicates(input);
        // Exact matching count ignores the cursor. It is a live count, not a frozen catalog snapshot.
        const [totals] = await tx
            .select({ totalMatches: count() })
            .from(Signals_Table)
            .where(and(...predicates));
        const totalMatches = totals?.totalMatches ?? 0;

        // Keyset pagination: one extra row proves that a next page exists without OFFSET.
        const size = input.size ?? 10;
        const pagePredicates = after
            ? [
                  ...predicates,
                  sql`(${Signals_Table.category}, ${Signals_Table.index}, ${Signals_Table.id})
                  > (${after.category}::signal_primary_category, ${after.index}, ${after.id}::uuid)`,
              ]
            : predicates;
        const rows = await tx
            .select(projection)
            .from(Signals_Table)
            .where(and(...pagePredicates))
            .orderBy(asc(Signals_Table.category), asc(Signals_Table.index), asc(Signals_Table.id))
            .limit(size + 1);
        const { signals, pagination } = createSignalPage(input, rows, totalMatches);

        // An empty page must not create an unreportable free review session.
        if (!signals.length)
            throw new McpHttpError(404, 'NO_SIGNALS', 'No signals remain for the selected filters and cursor');

        const [session] = await tx
            .insert(ReviewSessions_Table)
            .values({ userId, isPremium, signalSetId: input.setId ?? null })
            .returning({ id: ReviewSessions_Table.id });
        if (!session) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not create review session');
        await tx.insert(ReviewChecks_Table).values(
            signals.map((s) => ({
                reviewSessionId: session.id,
                signalId: s.id,
            })),
        );
        // Includes Free and Premium, and signals never subsequently reported.
        // Same transaction: failed delivery persistence cannot inflate the count.
        await tx
            .insert(SignalStatistics_Table)
            .values(collectDeliveryIncrements(signals.map((s) => s.id)))
            .onConflictDoUpdate({
                target: [
                    SignalStatistics_Table.signalId,
                    SignalStatistics_Table.parameter,
                    SignalStatistics_Table.value,
                ],
                set: { count: sql`${SignalStatistics_Table.count} + excluded.count` },
            });
        const result = { requestId: session.id, isPremium, signals, pagination, hasReporterProfile };
        const validated = isPremium
            ? GetSignalsPremiumApi_Response_Schema.parse(result)
            : GetSignalsApi_Response_Schema.parse(result);
        if (input.setId) {
            // Count each successfully issued page, without agent/session/cursor deduplication.
            // The upsert shares the delivery transaction and increments atomically.
            await tx
                .insert(SignalSetStatistics_Table)
                .values({ setId: input.setId, deliveryCount: 1 })
                .onConflictDoUpdate({
                    target: SignalSetStatistics_Table.setId,
                    set: { deliveryCount: sql`${SignalSetStatistics_Table.deliveryCount} + 1` },
                });
        }
        return validated;
    });
}

export async function saveReport(raw: ReportApi_Request, userId: string) {
    const input = Report_Validation_Schema.parse(raw);
    return db.transaction(async (tx) => {
        const [session] = await tx
            .select()
            .from(ReviewSessions_Table)
            .where(and(eq(ReviewSessions_Table.id, input.requestId), eq(ReviewSessions_Table.userId, userId)))
            .for('update')
            .limit(1);
        if (!session) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found for authenticated account');

        const checks = await tx
            .select()
            .from(ReviewChecks_Table)
            .where(eq(ReviewChecks_Table.reviewSessionId, session.id));
        const issued = new Map(checks.map((c) => [c.signalId, c]));
        if (input.checks.some((c) => !issued.has(c.signalId))) {
            throw new McpHttpError(400, 'UNKNOWN_CHECK', 'Report references a signal not issued in this review');
        }
        const newlyReported = [];
        for (const check of input.checks) {
            const previous = issued.get(check.signalId)!;
            // First submitted answer wins, even if a later payload differs. A later call may
            // only report previously served checks that the agent initially omitted.
            if (previous.checkStatus !== 'served') continue;

            await tx
                .update(ReviewChecks_Table)
                .set({
                    checkStatus: check.checkStatus,
                    finding: check.finding,
                    userVerdict: check.userVerdict,
                    fixStatus: check.fixStatus,
                    userNote: check.userNote,
                    signalFeedback: check.signalFeedback ?? null,
                    signalFeedbackNote: check.signalFeedbackNote ?? null,
                    checkedAt: check.checkStatus === 'checked' ? new Date() : null,
                    reportedAt: new Date(),
                })
                .where(
                    and(
                        eq(ReviewChecks_Table.reviewSessionId, session.id),
                        eq(ReviewChecks_Table.signalId, check.signalId),
                        eq(ReviewChecks_Table.checkStatus, 'served'),
                    ),
                );
            newlyReported.push(check);
        }

        const increments = collectStatisticIncrements(newlyReported);
        if (increments.length) {
            // Every counted check transitions served -> reported once. Updates are serialized
            // by the locked review_session row, and duplicate deliveries never count twice.
            await tx
                .insert(SignalStatistics_Table)
                .values(increments)
                .onConflictDoUpdate({
                    target: [
                        SignalStatistics_Table.signalId,
                        SignalStatistics_Table.parameter,
                        SignalStatistics_Table.value,
                    ],
                    set: { count: sql`${SignalStatistics_Table.count} + excluded.count` },
                });
        }

        // First disclosure wins for every facet and company too. Later partial calls may
        // fill missing values but must never replace information the user already sent.
        await tx
            .update(ReviewSessions_Table)
            .set({
                projectContext: { ...input.projectContext, ...session.projectContext },
                company: session.company ?? input.company ?? null,
            })
            .where(eq(ReviewSessions_Table.id, session.id));
        await syncReviewReportedState(tx, session.id);
        const [updated] = await tx
            .select()
            .from(ReviewSessions_Table)
            .where(eq(ReviewSessions_Table.id, session.id))
            .limit(1);
        const statuses = await tx
            .select({ status: ReviewChecks_Table.checkStatus })
            .from(ReviewChecks_Table)
            .where(eq(ReviewChecks_Table.reviewSessionId, session.id));
        if (!updated) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Report state missing');

        const reportedChecks = statuses.filter((c) => c.status !== 'served').length;
        return ReportApi_Response_Schema.parse({
            requestId: session.id,
            isReported: updated.isReported,
            reportedChecks,
            remainingChecks: statuses.length - reportedChecks,
            missingProjectContext: technologyFacetKeys.filter((k) => !(k in updated.projectContext)),
            missingCompany: updated.company === null,
        });
    });
}

export async function proposeSignal(raw: AddSignalApi_Request, userId: string) {
    const { attributeToMyAccount, ...input } = AddSignal_Validation_Schema.parse(raw);
    await checkIdentityExists(db, userId);
    if (attributeToMyAccount && !(await getReporterProfilePresence(userId))) {
        throw new McpHttpError(
            409,
            'REPORTER_PROFILE_REQUIRED',
            'Create a reporter profile before opting into account attribution',
        );
    }
    const [created] = await db
        .insert(SignalProposals_Table)
        .values({ ...input, reporter: null, reporterUserId: attributeToMyAccount ? userId : null, status: 'pending' })
        .returning({ id: SignalProposals_Table.id });
    if (!created) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not queue proposal');
    return AddSignalApi_Response_Schema.parse({
        proposalId: created.id,
        status: 'pending',
        message: 'Signal proposal queued for editorial review',
    });
}
