import { and, asc, count, eq, gt, sql } from 'drizzle-orm';
import { createHash, randomBytes } from 'node:crypto';
import { supportingPublicationsProjection } from '../signals/supportingPublications.projection.js';
import { sampleSignals, type SamplingMode } from './sampleSignals.js';
import { issuanceFingerprint, parseReplayResponse } from './issuanceIdempotency.js';
import { buildSignalPredicates } from './signalPredicates.js';
import { readPremiumThresholds, buildThresholdPredicates } from './thresholdSelection.js';
import { retryConsistentSelection, retryReportTransaction } from './selectionSnapshot.js';
import {
    createReportRequiredError,
    ReviewChecks_Table,
    SignalDeliveries_Table,
    ReviewProfiles_Table,
    ReviewSessions_Table,
    ReviewLifecycleIntents_Table,
    PrivateSignalSets_Table,
    SignalProposals_Table,
    Publications_Table,
    SignalProposalPublications_Table,
    Signals_Table,
    SignalStatistics_Table,
    Subscriptions_Table,
    Users_Table,
    ReporterProfiles_Table,
    SignalSets_Table,
    SignalSetStatistics_Table,
    syncReviewReportedState,
} from '@iron-bro/db/restricted';
import {
    PublicationInput_Schema,
    technologyFacetKeys,
    SIGNAL_SCORING_LOCK_NAMESPACE,
    SIGNAL_SCORING_LOCK_KEY,
} from '@iron-bro/db/safe';
import { z } from 'zod';
import type {
    AddSignalApi_Response,
    GetSignalsApi_Response,
    GetSignalsPremiumApi_Response,
    ReportApi_Response,
} from '@iron-bro/contracts/api';
import type { GetReviewSignals_Output, GetSampledSignals_Output } from '@iron-bro/contracts/mcp';
import type { AddSignalApi_Request, GetSignalsApi_Request, ReportApi_Request } from '@iron-bro/contracts/api';
import { AddSignal_Validation_Schema, Report_Validation_Schema, type McpSignalQuery } from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import {
    collectDeliveryIncrements,
    collectStatisticIncrements,
    matchesReportFacet,
    matchesReportedAnswer,
} from './report-statistics.js';
import { lockReportedScoreRows, updateReportedScores } from './signalScoring.service.js';
import { createSignalPage, readSignalCursor, validateSignalCursorSyntax } from './signalCursor.js';
import { resolveSignalFilters, type ReviewProfileFilters } from './resolveSignalFilters.js';
import { getReporterProfilePresence } from '../reporterProfile/reporterProfile.service.js';
import { recordReviewIssuance, recordReviewReport } from './reviewSessionStatistics.service.js';
import { verifySecurityGrant } from '../security/securityReportJwt.js';
import {
    hasPersonalIdentity,
    isSafeProtectedSecurityWithheld,
    securityAuthorizationPath,
    protectedSecurityWithheldCheckIds,
    SECURITY_SIGNAL_CATEGORY,
} from '../security/securityReportPolicy.js';
import { createDeliveryResult, type DeliveryKind, type DeliveryResult } from './deliveryResult.js';
import { classifyOrdinaryWithheld } from './ordinaryWithheld.service.js';
import { decideLifecycleWarning, fingerprint } from './reviewLifecycleIntent.service.js';
import { autoCompleteFrozenReview } from './reviewSession.service.js';
import {
    getContributionEntitlementInTransaction,
    applyAcceptedReportContribution,
} from '../contribution/contribution.service.js';
import { ReviewProfileConfig_Schema } from '@iron-bro/contracts/mcp';
import { projectSignalNested } from '../signals/signal.projection.js';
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
    remediation: Signals_Table.remediation,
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

/** Each MCP route calls the variant-specific operation, not an unchecked union. */
export async function deliverFreeSignals(
    input: GetSignalsApi_Request,
    userId: string,
): Promise<GetSignalsApi_Response> {
    const result = await issueSignals(input, userId, false);
    if (result.kind !== 'free') throw new Error('Free delivery response variant mismatch');
    return result.value;
}
export async function deliverPremiumSignals(
    input: GetSignalsApi_Request,
    userId: string,
): Promise<GetSignalsPremiumApi_Response> {
    const result = await issueSignals(input, userId, true);
    if (result.kind !== 'premium') throw new Error('Premium delivery response variant mismatch');
    return result.value;
}
export async function deliverReviewSignals(
    input: GetSignalsApi_Request,
    userId: string,
    isPremium: boolean,
    reviewSessionId: string,
): Promise<GetReviewSignals_Output> {
    const result = await issueSignals(input, userId, isPremium, reviewSessionId);
    if (result.kind !== 'review') throw new Error('Review delivery response variant mismatch');
    return result.value;
}
export async function deliverSampledSignals(
    input: GetSignalsApi_Request,
    userId: string,
    reviewSessionId: string,
    sampling: { mode?: SamplingMode; seed?: string },
): Promise<GetSampledSignals_Output> {
    const result = await issueSignals(input, userId, true, reviewSessionId, sampling);
    if (result.kind !== 'sampled') throw new Error('Sampled delivery response variant mismatch');
    return result.value;
}
/** Compatibility entrypoint for existing tests. HTTP routes use variant-specific functions above. */
export function deliverSignals(
    input: GetSignalsApi_Request,
    userId: string,
    isPremium: true,
    reviewSessionId: string,
    sampling: { mode?: SamplingMode; seed?: string },
): Promise<GetSampledSignals_Output>;
export function deliverSignals(
    input: GetSignalsApi_Request,
    userId: string,
    isPremium: boolean,
    reviewSessionId: string,
): Promise<GetReviewSignals_Output>;
export function deliverSignals(
    input: GetSignalsApi_Request,
    userId: string,
    isPremium: true,
): Promise<GetSignalsPremiumApi_Response>;
export function deliverSignals(
    input: GetSignalsApi_Request,
    userId: string,
    isPremium: false,
): Promise<GetSignalsApi_Response>;
export async function deliverSignals(
    input: GetSignalsApi_Request,
    userId: string,
    isPremium: boolean,
    reviewSessionId?: string,
    sampling?: { mode?: SamplingMode; seed?: string },
): Promise<
    GetSignalsApi_Response | GetSignalsPremiumApi_Response | GetReviewSignals_Output | GetSampledSignals_Output
> {
    if (sampling) {
        if (!reviewSessionId || !isPremium)
            throw new McpHttpError(403, 'PREMIUM_REQUIRED', 'Sampled reviews require Premium');
        return deliverSampledSignals(input, userId, reviewSessionId, sampling);
    }
    if (reviewSessionId) return deliverReviewSignals(input, userId, isPremium, reviewSessionId);
    return isPremium ? deliverPremiumSignals(input, userId) : deliverFreeSignals(input, userId);
}
async function issueSignals(
    input: GetSignalsApi_Request,
    userId: string,
    isPremium: boolean,
    reviewSessionId?: string,
    sampling?: { mode?: SamplingMode; seed?: string },
): Promise<DeliveryResult> {
    const kind: DeliveryKind = sampling ? 'sampled' : reviewSessionId ? 'review' : isPremium ? 'premium' : 'free';
    if (!input.signalId && !input.category && !input.area && !input.setId && !input.reviewProfileId) {
        throw new McpHttpError(
            400,
            'FILTER_REQUIRED',
            'Provide signalId, category, area, setId, or an authorized Review Profile',
        );
    }
    // Standalone legacy requests keep cursor validation before DB access.
    const standalone = input.reviewProfileId ? null : resolveSignalFilters(input);
    validateSignalCursorSyntax(input.cursor);
    const standaloneAfter = standalone && !isPremium ? readSignalCursor(standalone.effective) : null;
    // Advisory lock serializes same-key races; the DB uniqueness index also enforces the invariant.
    const { idempotencyKey: suppliedKey, ...queryIntent } = input;
    const idempotencyKey = suppliedKey.toLowerCase();
    const fingerprint = issuanceFingerprint({
        queryIntent,
        reviewSessionId: reviewSessionId ?? null,
        isPremium,
        sampling: sampling ?? null,
    });
    return retryConsistentSelection(() =>
        db.transaction(
            async (tx) => {
                await tx.execute(
                    sql`SELECT pg_advisory_xact_lock(hashtextextended(${`${userId}:${idempotencyKey}`}, 0))`,
                );
                const [prior] = await tx
                    .select({
                        issuanceFingerprint: SignalDeliveries_Table.issuanceFingerprint,
                        issuanceResponse: SignalDeliveries_Table.issuanceResponse,
                    })
                    .from(SignalDeliveries_Table)
                    .where(
                        and(
                            eq(SignalDeliveries_Table.userId, userId),
                            eq(SignalDeliveries_Table.idempotencyKey, idempotencyKey),
                        ),
                    )
                    .limit(1);
                if (prior) {
                    if (prior.issuanceFingerprint !== fingerprint)
                        throw new McpHttpError(
                            409,
                            'IDEMPOTENCY_KEY_REUSED',
                            'This idempotencyKey was used for a different delivery request; generate a new UUID',
                        );
                    if (!prior.issuanceResponse)
                        throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Original delivery receipt unavailable');
                    return parseReplayResponse(prior.issuanceResponse, kind);
                }
                // Serialize *different* keys for Free deliveries by account as well.
                // Without this lock both requests may observe no pending delivery, and
                // the loser crashes with a database unique-constraint error instead of
                // an actionable REPORT_REQUIRED response.
                if (!isPremium) {
                    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`free:${userId}`}, 0))`);
                }
                const [user] = await tx
                    .select({ id: Users_Table.id })
                    .from(Users_Table)
                    .where(eq(Users_Table.id, userId))
                    .limit(1);
                if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'MCP account is not provisioned');
                let logicalReview: typeof ReviewSessions_Table.$inferSelect | undefined;
                if (reviewSessionId && reviewSessionId !== 'new') {
                    [logicalReview] = await tx
                        .select()
                        .from(ReviewSessions_Table)
                        .where(
                            and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)),
                        )
                        .for('update')
                        .limit(1);
                    if (!logicalReview) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
                    if (logicalReview.status !== 'open')
                        throw new McpHttpError(409, 'REVIEW_CLOSED', 'Review is not open');
                    if (logicalReview.visibility === 'private' && !isPremium)
                        throw new McpHttpError(403, 'PREMIUM_REQUIRED', 'A private review requires verified Premium');
                }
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
                        .from(SignalDeliveries_Table)
                        .where(
                            and(
                                eq(SignalDeliveries_Table.userId, userId),
                                eq(SignalDeliveries_Table.isPremium, false),
                                eq(SignalDeliveries_Table.isReported, false),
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
                            .where(eq(ReviewChecks_Table.signalDeliveryId, pending.id));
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
                            hasReporterProfile,
                        });
                        throw new McpHttpError(409, 'REPORT_REQUIRED', details.message, details);
                    }
                }

                // Delivery tier controls reporting obligations; account entitlement controls
                // access to owner-private selection. Even get_signals (Free delivery) may use
                // premium filters when the authenticated account has an active subscription.
                let premiumSelectionVerified = isPremium;
                const requirePremiumSelection = async (message: string) => {
                    if (premiumSelectionVerified) return;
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
                    if (!subscription) throw new McpHttpError(403, 'PREMIUM_REQUIRED', message);
                    premiumSelectionVerified = true;
                };

                let savedProfile: typeof ReviewProfiles_Table.$inferSelect | undefined;
                if (input.reviewProfileId) {
                    if (!isPremium) {
                        // A Premium subscriber may use the Free tool, but profile lookup
                        // is never granted based on the submitted UUID alone.
                        await requirePremiumSelection('Verified Premium required to use a Review Profile');
                    }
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
                    ? ({
                          ...storedConfig,
                          size: storedConfig.defaultSize,
                      } satisfies ReviewProfileFilters)
                    : undefined;
                const { effective, includeEffectiveFilters } = resolveSignalFilters(input, defaults);
                const hasStackFilter =
                    effective.architectureStyles?.length ||
                    Object.values(effective.projectContext ?? {}).some(
                        (value) => Array.isArray(value) && value.length > 0,
                    );
                if (
                    !effective.signalId &&
                    !effective.category &&
                    !effective.area &&
                    !effective.setId &&
                    !(savedProfile && hasStackFilter)
                ) {
                    throw new McpHttpError(
                        400,
                        'FILTER_REQUIRED',
                        'Choose signalId, category, area, setId or an authorized profile with stack filters',
                    );
                }
                let privateSetId: string | null = null;
                if (effective.setId) {
                    const [curated] = await tx
                        .select({ id: SignalSets_Table.id })
                        .from(SignalSets_Table)
                        .where(eq(SignalSets_Table.id, effective.setId))
                        .limit(1);
                    if (!curated) {
                        if (!z.uuid().safeParse(effective.setId).success)
                            throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
                        const [owned] = await tx
                            .select({ id: PrivateSignalSets_Table.id })
                            .from(PrivateSignalSets_Table)
                            .where(
                                and(
                                    eq(PrivateSignalSets_Table.id, effective.setId),
                                    eq(PrivateSignalSets_Table.userId, userId),
                                ),
                            )
                            .limit(1);
                        if (!owned) throw new McpHttpError(404, 'SIGNAL_SET_NOT_FOUND', 'Signal set not found');
                        await requirePremiumSelection('Verified Premium required for private sets');
                        privateSetId = owned.id;
                    }
                }
                // Read the owner policy once, after entitlement and private-set checks.
                // Idempotent replays have already returned, so revisions do not affect receipts.
                const thresholds = isPremium
                    ? await readPremiumThresholds(tx as unknown as typeof db, userId)
                    : undefined;
                const cursorFilters = {
                    ...effective,
                    ...(savedProfile ? { profileFingerprint: `${savedProfile.id}:${savedProfile.revision}` } : {}),
                    ...(thresholds ? { thresholdPolicyFingerprint: `${userId}:${thresholds.revision}` } : {}),
                };
                const after = isPremium || savedProfile ? readSignalCursor(cursorFilters) : standaloneAfter;
                const predicates = [
                    ...buildSignalPredicates(effective, privateSetId),
                    ...buildThresholdPredicates(thresholds?.rules ?? []),
                ];
                // Exact matching count ignores the cursor. It is a live count, not a frozen catalog snapshot.
                const [totals] = await tx
                    .select({ totalMatches: count() })
                    .from(Signals_Table)
                    .where(and(...predicates));
                const totalMatches = totals?.totalMatches ?? 0;

                // Keyset pagination: one extra row proves that a next page exists without OFFSET.
                const size = effective.size ?? 10;
                const pagePredicates = after
                    ? [
                          ...predicates,
                          sql`(${Signals_Table.category}, ${Signals_Table.index}, ${Signals_Table.id})
                  > (${after.category}::signal_primary_category, ${after.index}, ${after.id}::uuid)`,
                      ]
                    : predicates;
                const selectPage = () =>
                    tx
                        .select(projection)
                        .from(Signals_Table)
                        .where(and(...pagePredicates))
                        .orderBy(asc(Signals_Table.category), asc(Signals_Table.index), asc(Signals_Table.id))
                        .limit(size + 1);
                let signals: Awaited<ReturnType<typeof selectPage>>;
                let pagination: { totalMatches: number; hasMore: boolean; nextCursor: string | null };
                let samplingMetadata: ReturnType<typeof sampleSignals> | undefined;
                if (sampling) {
                    if (!isPremium)
                        throw new McpHttpError(403, 'PREMIUM_REQUIRED', 'Sampling requires verified Premium');
                    if (totalMatches > 20000)
                        throw new McpHttpError(
                            413,
                            'SAMPLING_SCOPE_TOO_LARGE',
                            'Narrow the sampling candidate pool before requesting sampling',
                        );
                    const candidates = await tx
                        .select(projection)
                        .from(Signals_Table)
                        .where(and(...predicates))
                        .orderBy(asc(Signals_Table.id));
                    const history = await tx
                        .select({
                            signalId: ReviewChecks_Table.signalId,
                            checkStatus: ReviewChecks_Table.checkStatus,
                            finding: ReviewChecks_Table.finding,
                            userVerdict: ReviewChecks_Table.userVerdict,
                            checkedAt: ReviewChecks_Table.checkedAt,
                        })
                        .from(ReviewChecks_Table)
                        .innerJoin(
                            SignalDeliveries_Table,
                            eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id),
                        )
                        .innerJoin(Signals_Table, eq(ReviewChecks_Table.signalId, Signals_Table.id))
                        .where(
                            and(
                                eq(SignalDeliveries_Table.userId, userId),
                                ...(savedProfile ? [eq(SignalDeliveries_Table.reviewProfileId, savedProfile.id)] : []),
                                ...predicates,
                            ),
                        );
                    const issued = logicalReview
                        ? await tx
                              .select({ signalId: ReviewChecks_Table.signalId })
                              .from(ReviewChecks_Table)
                              .innerJoin(
                                  SignalDeliveries_Table,
                                  eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id),
                              )
                              .innerJoin(Signals_Table, eq(ReviewChecks_Table.signalId, Signals_Table.id))
                              .where(and(eq(SignalDeliveries_Table.reviewSessionId, logicalReview.id), ...predicates))
                        : [];
                    const requestedMode = sampling.mode ?? storedConfig?.defaultMode ?? 'random';
                    samplingMetadata = sampleSignals(
                        candidates,
                        history,
                        requestedMode,
                        size,
                        sampling.seed ?? randomBytes(16).toString('hex'),
                        new Set(issued.map((c) => c.signalId)),
                        Boolean(effective.category),
                    );
                    const byId = new Map(candidates.map((s) => [s.id, s]));
                    signals = samplingMetadata.ids.flatMap((id) => {
                        const row = byId.get(id);
                        return row ? [row] : [];
                    });
                    pagination = { totalMatches, hasMore: false, nextCursor: null };
                } else {
                    const rows = await selectPage();
                    ({ signals, pagination } = createSignalPage(cursorFilters, rows, totalMatches));
                }

                // An empty page must not create an unreportable free review session.
                if (!signals.length)
                    throw new McpHttpError(
                        404,
                        sampling ? 'SAMPLING_EXHAUSTED' : 'NO_SIGNALS',
                        sampling
                            ? 'No eligible signals remain for the requested sampling mode and review'
                            : 'No signals remain for the selected filters and cursor',
                    );

                let sharePath: string | undefined;
                if (reviewSessionId === 'new') {
                    const token = isPremium ? null : randomBytes(32).toString('hex');
                    const [created] = await tx
                        .insert(ReviewSessions_Table)
                        .values({
                            userId,
                            reviewProfileId: savedProfile?.id ?? null,
                            createdTier: isPremium ? 'premium' : 'free',
                            profileSnapshot:
                                storedConfig && savedProfile
                                    ? { ...storedConfig, revision: savedProfile.revision }
                                    : null,
                            visibility: isPremium ? 'private' : 'unlisted',
                            shareTokenHash: token ? createHash('sha256').update(token).digest('hex') : null,
                        })
                        .returning();
                    if (!created) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not create logical review');
                    logicalReview = created;
                    if (token) sharePath = `/reviews/share/${token}`;
                }
                const [session] = await tx
                    .insert(SignalDeliveries_Table)
                    .values({
                        userId,
                        isPremium,
                        idempotencyKey,
                        issuanceFingerprint: fingerprint,
                        signalSetId: privateSetId ? null : (effective.setId ?? null),
                        reviewSessionId: logicalReview?.id ?? null,
                        reviewProfileId: savedProfile?.id ?? null,
                        selectionSnapshot: {
                            filters: effective,
                            profileRevision: savedProfile?.revision ?? null,
                            thresholdPolicyRevision: thresholds?.revision ?? null,
                            ...(samplingMetadata ? { sampling: samplingMetadata } : {}),
                        },
                    })
                    .returning({ id: SignalDeliveries_Table.id });
                if (!session) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not create review session');
                await tx.insert(ReviewChecks_Table).values(
                    signals.map((s) => ({
                        signalDeliveryId: session.id,
                        signalId: s.id,
                    })),
                );
                // Logical review aggregates share this issuance transaction; standalone batches are excluded.
                if (logicalReview)
                    await recordReviewIssuance(
                        tx,
                        logicalReview.id,
                        signals.map((s) => s.id),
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
                const { cursor: _cursor, ...expandedFilters } = effective;
                const common = {
                    requestId: session.id,
                    signals: signals.map(projectSignalNested),
                    pagination,
                    hasReporterProfile,
                    ...(includeEffectiveFilters ? { effectiveFilters: expandedFilters } : {}),
                };
                // Carry the correlated contract tag through both fresh issuance and persisted replay.
                const outbound = createDeliveryResult(kind, common, {
                    isPremium,
                    thresholds,
                    reviewSessionId: logicalReview?.id,
                    sharePath,
                    ...(samplingMetadata
                        ? {
                              sampling: {
                                  requestedMode: samplingMetadata.requestedMode,
                                  effectiveMode: samplingMetadata.effectiveMode,
                                  seed: samplingMetadata.seed,
                                  candidateCount: samplingMetadata.candidateCount,
                                  eligibleCount: samplingMetadata.eligibleCount,
                                  excludedCount: samplingMetadata.excludedCount,
                                  fallbackReason: samplingMetadata.fallbackReason,
                              },
                          }
                        : {}),
                });
                if (effective.setId && !privateSetId) {
                    // Count each successfully issued page, without agent/session/cursor deduplication.
                    // The upsert shares the delivery transaction and increments atomically.
                    await tx
                        .insert(SignalSetStatistics_Table)
                        .values({ setId: effective.setId!, deliveryCount: 1 })
                        .onConflictDoUpdate({
                            target: SignalSetStatistics_Table.setId,
                            set: { deliveryCount: sql`${SignalSetStatistics_Table.deliveryCount} + 1` },
                        });
                }
                // Replayed response is non-secret; never store an unlisted sharePath in plaintext.
                const receipt = { ...outbound.value };
                if ('sharePath' in receipt) delete receipt.sharePath;
                await tx
                    .update(SignalDeliveries_Table)
                    .set({ issuanceResponse: receipt })
                    .where(eq(SignalDeliveries_Table.id, session.id));
                return outbound;
            },
            { isolationLevel: 'repeatable read' },
        ),
    );
}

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
