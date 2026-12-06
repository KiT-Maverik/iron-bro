import { and, count, eq, sql } from 'drizzle-orm';
import { createHash } from 'node:crypto';
import { supportingPublicationsProjection } from '../signals/supportingPublications.projection.js';
import { retryReportTransaction } from './selectionSnapshot.js';
import {
    ReviewChecks_Table,
    SignalDeliveries_Table,
    ReviewSessions_Table,
    ReviewLifecycleIntents_Table,
    SignalProposals_Table,
    Publications_Table,
    SignalProposalPublications_Table,
    Signals_Table,
    SignalStatistics_Table,
    Users_Table,
    ReporterProfiles_Table,
    syncReviewReportedState,
} from '@iron-bro/db/restricted';
import {
    PublicationInput_Schema,
    technologyFacetKeys,
    SIGNAL_SCORING_LOCK_NAMESPACE,
    SIGNAL_SCORING_LOCK_KEY,
} from '@iron-bro/db/safe';
import type { AddSignalApi_Response, ReportApi_Response } from '@iron-bro/contracts/api';
import type { AddSignalApi_Request, ReportApi_Request } from '@iron-bro/contracts/api';
import { AddSignal_Validation_Schema, Report_Validation_Schema } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { collectStatisticIncrements, matchesReportFacet, matchesReportedAnswer } from './report-statistics.js';
import { lockReportedScoreRows, updateReportedScores } from './signalScoring.service.js';
import { getReporterProfilePresence } from '../reporterProfile/reporterProfile.service.js';
import { recordReviewReport } from './reviewSessionStatistics.service.js';
import { verifySecurityGrant } from '../security/securityReportJwt.js';
import {
    hasPersonalIdentity,
    isSafeProtectedSecurityWithheld,
    securityAuthorizationPath,
    protectedSecurityWithheldCheckIds,
    SECURITY_SIGNAL_CATEGORY,
} from '../security/securityReportPolicy.js';
import { classifyOrdinaryWithheld } from './ordinaryWithheld.service.js';
import { decideLifecycleWarning, fingerprint } from './reviewLifecycleIntent.service.js';
import { autoCompleteFrozenReview } from './reviewSession.service.js';
import {
    getContributionEntitlementInTransaction,
    applyAcceptedReportContribution,
} from '../contribution/contribution.service.js';
import {
    consentAwareSignalReporter,
    consentedSignalReporterPersona,
} from '../signals/reporterAttribution.projection.js';

export const projection = {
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
    recommendations: Signals_Table.recommendations,
    exceptions: Signals_Table.exceptions,
    supportingPublications: supportingPublicationsProjection,
    reporter: consentAwareSignalReporter,
    reporterPersona: consentedSignalReporterPersona,
} as const;

const checkIdentityExists = async (executor: typeof db, userId: string) => {
    const [user] = await executor
        .select({ id: Users_Table.id })
        .from(Users_Table)
        .where(eq(Users_Table.id, userId))
        .limit(1);
    if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP account is not provisioned');
};

export async function saveReport(raw: ReportApi_Request, userId: string): Promise<ReportApi_Response> {
    const input = Report_Validation_Schema.parse(raw);
    // Read-only replay fast path. A previously WARNED transport intent must
    // return the same warning even after a separate accepted call finished the
    // delivery or automatically completed the entire review.
    if (input.idempotencyKey) {
        const [replay] = await db
            .select()
            .from(ReviewLifecycleIntents_Table)
            .where(
                and(
                    eq(ReviewLifecycleIntents_Table.userId, userId),
                    eq(ReviewLifecycleIntents_Table.idempotencyKey, input.idempotencyKey.toLowerCase()),
                ),
            )
            .limit(1);
        if (replay) {
            const payloadFingerprint = fingerprint({
                requestId: input.requestId,
                checks: input.checks,
                projectContext: input.projectContext,
            });
            if (
                replay.kind !== 'ordinary-withheld' ||
                replay.signalDeliveryId !== input.requestId ||
                replay.payloadFingerprint !== payloadFingerprint
            )
                throw new McpHttpError(
                    409,
                    'IDEMPOTENCY_KEY_REUSED',
                    'The idempotencyKey was already used for a different report intent',
                );
            if (replay.state === 'warned') {
                throw new McpHttpError(
                    409,
                    'WITHHELD_WARNING',
                    "Don't do it, bro. This is a transport retry of the original warning, NOT consent. Explain the 24-hour High Ground restriction before a new intentional request.",
                    {
                        requestId: input.requestId,
                        affectedCount: replay.affectedCount,
                        // Path identities are server-derived metadata stored with
                        // the original intent; never recalculate against the
                        // changed post-acceptance DB snapshot.
                        fieldPaths: replay.scopePaths,
                        signalIds: [
                            ...new Set(
                                replay.scopePaths.flatMap(
                                    (path) => /^checks\[([0-9a-f-]{36})\]\./.exec(path)?.[1] ?? [],
                                ),
                            ),
                        ],
                    },
                );
            }
            // An ACCEPTED exact retry must be a non-writing status recovery.
            const [delivery] = await db
                .select()
                .from(SignalDeliveries_Table)
                .where(and(eq(SignalDeliveries_Table.id, input.requestId), eq(SignalDeliveries_Table.userId, userId)))
                .limit(1);
            if (!delivery) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Delivery not found');
            const statuses = await db
                .select({ status: ReviewChecks_Table.checkStatus })
                .from(ReviewChecks_Table)
                .where(eq(ReviewChecks_Table.signalDeliveryId, delivery.id));
            const reportedChecks = statuses.filter((c) => c.status !== 'served').length;
            return {
                requestId: delivery.id,
                isReported: delivery.isReported,
                reportedChecks,
                remainingChecks: statuses.length - reportedChecks,
                missingProjectContext: technologyFacetKeys.filter((key) => !(key in delivery.projectContext)),
            } satisfies ReportApi_Response;
        }
    }
    const result = await retryReportTransaction(async (tx) => {
        // Owner-row lock MUST precede every review/session lock: C's restriction
        // writer and distributed admission use this stable global lock order.
        await getContributionEntitlementInTransaction(tx, userId);
        // Shared lock first: imports and rebuilds use the same transaction-wide ordering.
        await tx.execute(
            sql`SELECT pg_advisory_xact_lock(${SIGNAL_SCORING_LOCK_NAMESPACE}, ${SIGNAL_SCORING_LOCK_KEY})`,
        );
        // Match the lock order used by completeReviewSession/cancelReview:
        // logical review row first, then delivery. Otherwise simultaneous report
        // and finalize can deadlock (delivery -> review vs review -> delivery).
        const [locator] = await tx
            .select({ reviewSessionId: SignalDeliveries_Table.reviewSessionId })
            .from(SignalDeliveries_Table)
            .where(and(eq(SignalDeliveries_Table.id, input.requestId), eq(SignalDeliveries_Table.userId, userId)))
            .limit(1);
        if (!locator) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found for authenticated account');
        if (locator.reviewSessionId) {
            const [logicalReview] = await tx
                .select({ status: ReviewSessions_Table.status })
                .from(ReviewSessions_Table)
                .where(eq(ReviewSessions_Table.id, locator.reviewSessionId))
                .for('update')
                .limit(1);
            if (logicalReview?.status !== 'open')
                throw new McpHttpError(409, 'REVIEW_CLOSED', 'Finalized reviews cannot accept new reports');
        }
        const [session] = await tx
            .select()
            .from(SignalDeliveries_Table)
            .where(and(eq(SignalDeliveries_Table.id, input.requestId), eq(SignalDeliveries_Table.userId, userId)))
            .for('update')
            .limit(1);
        if (!session) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found for authenticated account');

        const checks = await tx
            .select()
            .from(ReviewChecks_Table)
            .where(eq(ReviewChecks_Table.signalDeliveryId, session.id));
        const issued = new Map(checks.map((c) => [c.signalId, c]));
        if (input.checks.some((c) => !issued.has(c.signalId))) {
            throw new McpHttpError(400, 'UNKNOWN_CHECK', 'Report references a signal not issued in this review');
        }
        // Security category and personal identity must be derived from trusted DB rows,
        // never inferred from an agent's declaration. The whole classification is read
        // before any report, statistics, or delivery-context mutation.
        const [identity] = await tx
            .select({
                firstName: ReporterProfiles_Table.firstName,
                lastName: ReporterProfiles_Table.lastName,
                linkedinId: ReporterProfiles_Table.linkedinId,
                updatedAt: ReporterProfiles_Table.updatedAt,
            })
            .from(ReporterProfiles_Table)
            .where(eq(ReporterProfiles_Table.userId, userId))
            .for('share')
            .limit(1);
        const isIdentified = hasPersonalIdentity(identity);
        const issuedCategories = await tx
            .select({
                signalId: ReviewChecks_Table.signalId,
                category: Signals_Table.category,
            })
            .from(ReviewChecks_Table)
            .innerJoin(Signals_Table, eq(ReviewChecks_Table.signalId, Signals_Table.id))
            .where(eq(ReviewChecks_Table.signalDeliveryId, session.id));
        const categories = new Map(issuedCategories.map((item) => [item.signalId, item.category]));

        const protectedWithheldIds = protectedSecurityWithheldCheckIds(categories, input.checks);
        // A security withheld result can bypass the ordinary withholding gate,
        // but only its checked outcome placeholders. Independent signal-feedback
        // withholding and projectContext facets remain ordinary disclosures.
        for (const check of input.checks) {
            if (protectedWithheldIds.has(check.signalId) && !isSafeProtectedSecurityWithheld(check)) {
                throw new McpHttpError(
                    400,
                    'INVALID_ARGUMENTS',
                    'Protected security withheld cannot contain result notes',
                );
            }
        }
        const capability = verifySecurityGrant(input.securityAuthorizationToken);
        const scopedGrant =
            isIdentified &&
            identity &&
            capability &&
            capability.sub === userId &&
            capability.requestId === session.id &&
            capability.identityVersion === identity.updatedAt.getTime()
                ? new Set(capability.signalIds)
                : new Set<string>();
        const blockedSignalIds = input.checks
            .filter(
                (check) =>
                    isIdentified &&
                    categories.get(check.signalId) === SECURITY_SIGNAL_CATEGORY &&
                    issued.get(check.signalId)?.checkStatus === 'served' &&
                    check.checkStatus !== 'withheld' &&
                    !scopedGrant.has(check.signalId),
            )
            .map((check) => check.signalId);
        const blockedSet = new Set(blockedSignalIds);
        const acceptedChecks = input.checks.filter((check) => !blockedSet.has(check.signalId));
        // Rejected outcomes stay exclusively in the caller's transient context:
        // no pending queue, auto-withheld record, row insert or statistical credit.

        const protectedSecuritySignalIds = protectedWithheldIds;
        const ordinary = classifyOrdinaryWithheld(
            acceptedChecks,
            input.projectContext as Record<string, string | readonly string[]>,
            session.projectContext as Record<string, unknown>,
            new Set(checks.filter((c) => c.checkStatus === 'served').map((c) => c.signalId)),
            protectedSecuritySignalIds,
        );
        const pendingOrdinaryIds = new Set(ordinary.pendingChecks.map((c) => c.signalId));
        const ordinaryCount = ordinary.pendingFacets.length + ordinary.pendingChecks.length;
        let decision: Awaited<ReturnType<typeof decideLifecycleWarning>> | null = null;
        if (ordinaryCount) {
            if (!input.idempotencyKey)
                throw new McpHttpError(
                    400,
                    'IDEMPOTENCY_KEY_REQUIRED',
                    'New ordinary withheld fields require an idempotencyKey UUID for a safe warning-before-write',
                );
            decision = await decideLifecycleWarning(tx, {
                userId,
                idempotencyKey: input.idempotencyKey,
                kind: 'ordinary-withheld',
                reviewSessionId: session.reviewSessionId,
                signalDeliveryId: session.id,
                payloadFingerprint: fingerprint({
                    requestId: session.id,
                    checks: input.checks,
                    projectContext: input.projectContext,
                }),
                scopeFingerprint: fingerprint({ requestId: session.id, fieldPaths: ordinary.fieldPaths }),
                affectedCount: ordinaryCount,
                scopePaths: ordinary.fieldPaths,
            });
        }
        const acceptOrdinary = decision === 'accept';
        // Reject contradictory retries before any mutation. Each delivery is locked above,
        // so concurrent identical submissions are safe; divergent submissions return 409.
        for (const facet of technologyFacetKeys) {
            const previous = session.projectContext[facet];
            if (previous !== undefined && !matchesReportFacet(previous, input.projectContext[facet])) {
                throw new McpHttpError(409, 'REPORT_CONFLICT', `Previously disclosed ${facet} cannot be changed`);
            }
        }
        const newlyReported = [];
        for (const check of acceptedChecks) {
            const previous = issued.get(check.signalId)!;
            // Pending ordinary-withheld checks stay entirely unwritten until a
            // DISTINCT owner-directed second request (never a transport retry).
            if (pendingOrdinaryIds.has(check.signalId) && !acceptOrdinary) continue;
            // First submitted response wins. A legacy NULL signalFeedback is immutable,
            // never silently converted to 'ok', 'not-evaluated' or another fabricated rating.
            if (previous.checkStatus !== 'served') {
                if (
                    !matchesReportedAnswer(previous, {
                        checkStatus: check.checkStatus,
                        finding: check.finding,
                        userVerdict: check.userVerdict,
                        fixStatus: check.fixStatus,
                        userNote: check.userNote ?? null,
                        signalFeedback: check.signalFeedback,
                        signalFeedbackNote: check.signalFeedbackNote ?? null,
                        modelProvenance: check.modelProvenance ?? null,
                    })
                ) {
                    throw new McpHttpError(
                        409,
                        'REPORT_CONFLICT',
                        'Signal response was previously recorded with different values',
                    );
                }
                continue;
            }

            await tx
                .update(ReviewChecks_Table)
                .set({
                    checkStatus: check.checkStatus,
                    finding: check.finding,
                    userVerdict: check.userVerdict,
                    fixStatus: check.fixStatus,
                    userNote: check.userNote ?? null,
                    signalFeedback: check.signalFeedback,
                    signalFeedbackNote: check.signalFeedbackNote ?? null,
                    modelProvenance: check.modelProvenance ?? null,
                    checkedAt: check.checkStatus === 'checked' ? new Date() : null,
                    reportedAt: new Date(),
                })
                .where(
                    and(
                        eq(ReviewChecks_Table.signalDeliveryId, session.id),
                        eq(ReviewChecks_Table.signalId, check.signalId),
                        eq(ReviewChecks_Table.checkStatus, 'served'),
                    ),
                );
            // Persisted notes have nullable columns, even though both fields are
            // optional in the incoming report schema. Normalize once so every
            // downstream statistics/scoring consumer sees the same snapshot.
            newlyReported.push({
                ...check,
                userNote: check.userNote ?? null,
                signalFeedbackNote: check.signalFeedbackNote ?? null,
                modelProvenance: check.modelProvenance ?? null,
            });
        }

        if (session.reviewSessionId) await recordReviewReport(tx, session.reviewSessionId, newlyReported);
        // Lock affected public sets, then signals, before changing aggregates.
        // Distinct deliveries can report the same signal concurrently.
        const scoreLocks = await lockReportedScoreRows(tx, newlyReported);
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

        await updateReportedScores(tx, newlyReported, scoreLocks);

        // First disclosure wins for every technology facet. Later partial calls may
        // fill missing values but must never replace information the user already sent.
        const acceptedContext = Object.fromEntries(
            Object.entries(input.projectContext).filter(
                ([field]) =>
                    acceptOrdinary ||
                    !ordinary.pendingFacets.includes(field as (typeof ordinary.pendingFacets)[number]),
            ),
        ) as typeof session.projectContext;
        await tx
            .update(SignalDeliveries_Table)
            .set({
                projectContext: { ...acceptedContext, ...session.projectContext },
            })
            .where(eq(SignalDeliveries_Table.id, session.id));
        await syncReviewReportedState(tx, session.id);
        // Restriction is committed with the accepted outcome, exactly once per
        // deliberate warning scope. Do not penalize first warnings, retries or
        // protected security-result withheld.
        if (acceptOrdinary) {
            await applyAcceptedReportContribution(tx, userId, new Date(), {
                checks: newlyReported,
                projectContext: acceptedContext,
                protectedSecurityWithheldCheckIds: protectedSecuritySignalIds,
            });
        }
        if (session.reviewSessionId) await autoCompleteFrozenReview(tx, session.reviewSessionId);
        const [updated] = await tx
            .select()
            .from(SignalDeliveries_Table)
            .where(eq(SignalDeliveries_Table.id, session.id))
            .limit(1);
        const statuses = await tx
            .select({ status: ReviewChecks_Table.checkStatus })
            .from(ReviewChecks_Table)
            .where(eq(ReviewChecks_Table.signalDeliveryId, session.id));
        if (!updated) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Report state missing');

        const reportedChecks = statuses.filter((c) => c.status !== 'served').length;
        const response = {
            requestId: session.id,
            isReported: updated.isReported,
            reportedChecks,
            remainingChecks: statuses.length - reportedChecks,
            acceptedSignalIds: acceptedChecks
                .filter((check) => acceptOrdinary || !pendingOrdinaryIds.has(check.signalId))
                .map((check) => check.signalId),
            ...(blockedSignalIds.length
                ? {
                      securityBlocked: {
                          code: 'SECURITY_REPORTING_BLOCKED' as const,
                          requestId: session.id,
                          signalIds: blockedSignalIds,
                          authorizationPath: securityAuthorizationPath(session.id),
                      },
                  }
                : {}),
            missingProjectContext: technologyFacetKeys.filter((k) => !(k in updated.projectContext)),
        } satisfies ReportApi_Response;
        return {
            response,
            warning:
                decision === 'warn' || decision === 'replay-warning'
                    ? {
                          requestId: session.id,
                          signalIds: [...pendingOrdinaryIds],
                          fieldPaths: ordinary.fieldPaths,
                          affectedCount: ordinaryCount,
                          acceptedChecks: newlyReported.length,
                          reportProgress: response,
                          acceptedSignalIds: response.acceptedSignalIds,
                          securityBlocked: response.securityBlocked,
                      }
                    : null,
        };
    });
    if (result.warning) {
        // The transaction is already committed: independently valid disclosures
        // survived, but no ordinary withheld outcomes or penalty were recorded.
        throw new McpHttpError(
            409,
            'WITHHELD_WARNING',
            "Don't do it, bro. Ordinary withheld outcomes cost The High Ground for 24 hours. Explain this to your meatbag; only a NEW deliberate idempotencyKey with the same scope can accept them.",
            result.warning,
        );
    }
    return result.response;
}

/** URL and publication type are a canonical external source identity, independent
 * of optional disclosures (year, authors etc.). Distinct editions need distinct
 * URLs or editorial resolution; they are never silently conflated.
 */
function proposalPublicationSlug(publication: {
    type: string;
    title: string;
    url?: string | null;
    year?: number | null;
    publisher?: string | null;
    authors?: string[] | null;
}) {
    const key = publication.url
        ? JSON.stringify([publication.type, new URL(publication.url).href])
        : JSON.stringify([
              publication.type,
              publication.title,
              publication.year ?? null,
              publication.publisher ?? null,
              publication.authors ?? null,
          ]);
    return 'submitted-' + createHash('sha256').update(key).digest('hex');
}

export async function proposeSignal(raw: AddSignalApi_Request, userId: string): Promise<AddSignalApi_Response> {
    const { attributeToMyAccount, supportingPublications: sources, ...input } = AddSignal_Validation_Schema.parse(raw);
    // Tool JSON Schema is intentionally refinement-free; enforce security rules again
    // at the persistence boundary (e.g. reject URL userinfo, control chars, bad author names).
    const supportingPublications = sources?.map((source) => PublicationInput_Schema.parse(source)) ?? [];
    await checkIdentityExists(db, userId);
    if (attributeToMyAccount && !(await getReporterProfilePresence(userId))) {
        throw new McpHttpError(
            409,
            'REPORTER_PROFILE_REQUIRED',
            'Create a reporter profile before opting into account attribution',
        );
    }
    return db.transaction(async (tx) => {
        const [created] = await tx
            .insert(SignalProposals_Table)
            .values({
                ...input,
                reporter: null,
                reporterUserId: attributeToMyAccount ? userId : null,
                status: 'pending',
            })
            .returning({ id: SignalProposals_Table.id });
        if (!created) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not queue proposal');
        for (const source of supportingPublications ?? []) {
            const slug = proposalPublicationSlug(source);
            const metadata = {
                type: source.type,
                title: source.title,
                url: source.url ? new URL(source.url).href : null,
                year: source.year ?? null,
                publisher: source.publisher ?? null,
                authors: source.authors ?? null,
            };
            // Serialize canonical URL identity across partial and concurrent submissions.
            // Metadata enrichment is allowed only when the stored field is missing.
            await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${slug}, 0))`);
            const [existing] = metadata.url
                ? await tx
                      .select()
                      .from(Publications_Table)
                      .where(and(eq(Publications_Table.type, metadata.type), eq(Publications_Table.url, metadata.url)))
                      .for('update')
                      .limit(1)
                : await tx
                      .select()
                      .from(Publications_Table)
                      .where(eq(Publications_Table.slug, slug))
                      .for('update')
                      .limit(1);
            let stored = existing;
            if (stored) {
                if (stored.title !== metadata.title || stored.type !== metadata.type) {
                    throw new McpHttpError(
                        409,
                        'PUBLICATION_CONFLICT',
                        'This URL belongs to a different title or edition; provide edition-specific evidence',
                    );
                }
                const enrich: Partial<typeof metadata> = {};
                for (const field of ['year', 'publisher', 'authors'] as const) {
                    const provided = metadata[field];
                    const saved = stored[field];
                    if (provided == null) continue;
                    if (saved != null && JSON.stringify(saved) !== JSON.stringify(provided)) {
                        throw new McpHttpError(
                            409,
                            'PUBLICATION_CONFLICT',
                            'Publication metadata conflicts with an existing source; editorial resolution required',
                        );
                    }
                    if (saved == null) {
                        // All fields are nullable in the DB; type-safe updates are explicit below.
                        if (field === 'year') enrich.year = metadata.year;
                        if (field === 'publisher') enrich.publisher = metadata.publisher;
                        if (field === 'authors') enrich.authors = metadata.authors;
                    }
                }
                if (Object.keys(enrich).length) {
                    const [updated] = await tx
                        .update(Publications_Table)
                        .set(enrich)
                        .where(eq(Publications_Table.id, stored.id))
                        .returning();
                    if (!updated) throw new Error('Publication enrichment failed');
                    stored = updated;
                }
            } else {
                await tx
                    .insert(Publications_Table)
                    .values({ slug, ...metadata })
                    .onConflictDoNothing();
                const [resolved] = await tx
                    .select()
                    .from(Publications_Table)
                    .where(eq(Publications_Table.slug, slug))
                    .limit(1);
                if (!resolved)
                    throw new McpHttpError(
                        409,
                        'PUBLICATION_CONFLICT',
                        'Source identity collides with a different editorial publication',
                    );
                if (
                    resolved.title !== metadata.title ||
                    resolved.type !== metadata.type ||
                    resolved.url !== metadata.url
                ) {
                    throw new McpHttpError(409, 'PUBLICATION_CONFLICT', 'Conflicting source identity');
                }
                stored = resolved;
            }
            await tx
                .insert(SignalProposalPublications_Table)
                .values({ proposalId: created.id, publicationId: stored.id })
                .onConflictDoNothing();
        }
        return {
            proposalId: created.id,
            status: 'pending',
            message: 'Signal proposal queued for editorial review',
        } satisfies AddSignalApi_Response;
    });
}
