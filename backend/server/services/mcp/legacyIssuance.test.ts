/** Historical issuance-only regression fixture. EXCLUDED from production TS builds.
 * Legacy callers below have NO registered MCP/HTTP entrypoints. Migrate these
 * assertions to review-first endpoints before removing this test fixture.
 */
import { and, asc, count, eq, gt, inArray, sql } from 'drizzle-orm';
import { createHash, randomBytes } from 'node:crypto';
import { supportingPublicationsProjection } from '../signals/supportingPublications.projection.js';
import { sampleSignals, type SamplingMode } from './sampleSignals.js';
import { issuanceFingerprint } from './issuanceIdempotency.js';
import { parseReplayResponse } from './legacyReplay.test.js';
import { buildSignalPredicates } from './signalPredicates.js';
import { readPremiumThresholds, buildThresholdPredicates } from './thresholdSelection.js';
import { retryConsistentSelection } from './selectionSnapshot.js';
import {
    createReportRequiredError,
    ReviewChecks_Table,
    SignalDeliveries_Table,
    SignalDeliveryOwnerKeys_Table,
    ReviewProfiles_Table,
    ReviewSessions_Table,
    PrivateSignalSets_Table,
    Signals_Table,
    SignalStatistics_Table,
    Subscriptions_Table,
    Users_Table,
    SignalSets_Table,
    SignalSetStatistics_Table,
} from '@iron-bro/db/restricted';
import { technologyFacetKeys } from '@iron-bro/db/safe';
import { z } from 'zod';
import type { GetSignalsApi_Response, GetSignalsPremiumApi_Response } from '@iron-bro/contracts/testing/legacy';
import type { GetReviewSignals_Output, GetSampledSignals_Output } from '@iron-bro/contracts/testing/legacy';
import type { GetSignalsApi_Request } from '@iron-bro/contracts/testing/legacy';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { collectDeliveryIncrements } from './report-statistics.js';
import { createSignalPage, readSignalCursor, validateSignalCursorSyntax } from './signalCursor.js';
import { resolveSignalFilters, type ReviewProfileFilters } from './resolveSignalFilters.js';
import { recordReviewIssuance } from './reviewSessionStatistics.service.js';
import { createDeliveryResult, type DeliveryKind, type DeliveryResult } from './legacyDeliveryResult.test.js';
import { fingerprint } from './reviewLifecycleIntent.service.js';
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
    recommendations: Signals_Table.recommendations,
    exceptions: Signals_Table.exceptions,
    supportingPublications: supportingPublicationsProjection,
    reporter: consentAwareSignalReporter,
    reporterPersona: consentedSignalReporterPersona,
} as const;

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
                // Acquire the account-wide Free gate BEFORE the first MVCC read.
                // REPEATABLE READ would otherwise retain a snapshot captured
                // before waiting on another Free issuance's lock.
                if (!isPremium)
                    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`free:${userId}`}, 0))`);
                const [prior] = await tx
                    .select({
                        issuanceFingerprint: SignalDeliveries_Table.issuanceFingerprint,
                        issuanceResponse: SignalDeliveries_Table.issuanceResponse,
                    })
                    .from(SignalDeliveryOwnerKeys_Table)
                    .innerJoin(
                        SignalDeliveries_Table,
                        eq(SignalDeliveryOwnerKeys_Table.signalDeliveryId, SignalDeliveries_Table.id),
                    )
                    .where(
                        and(
                            eq(SignalDeliveryOwnerKeys_Table.userId, userId),
                            eq(SignalDeliveryOwnerKeys_Table.idempotencyKey, idempotencyKey),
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
                        .select({
                            id: SignalDeliveries_Table.id,
                            projectContext: SignalDeliveries_Table.projectContext,
                        })
                        .from(SignalDeliveryOwnerKeys_Table)
                        .innerJoin(
                            SignalDeliveries_Table,
                            eq(SignalDeliveryOwnerKeys_Table.signalDeliveryId, SignalDeliveries_Table.id),
                        )
                        .where(
                            and(
                                eq(SignalDeliveryOwnerKeys_Table.userId, userId),
                                eq(SignalDeliveryOwnerKeys_Table.isPendingFree, true),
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
                        .innerJoin(
                            ReviewSessions_Table,
                            eq(SignalDeliveries_Table.reviewSessionId, ReviewSessions_Table.id),
                        )
                        .where(
                            and(
                                eq(ReviewSessions_Table.userId, userId),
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
                if (reviewSessionId === 'new' || !logicalReview) {
                    // Retired standalone test issuers now create an internal legacy
                    // session: every issued delivery must have a durable owner.
                    const token = reviewSessionId === 'new' && !isPremium ? randomBytes(32).toString('hex') : null;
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
                        isPremium,
                        idempotencyKey,
                        issuanceFingerprint: fingerprint,
                        signalSetId: privateSetId ? null : (effective.setId ?? null),
                        reviewSessionId: logicalReview!.id,
                        reviewProfileId: savedProfile?.id ?? null,
                        selectionSnapshot: {
                            filters: effective,
                            profileRevision: savedProfile?.revision ?? null,
                            thresholdPolicyRevision: thresholds?.revision ?? null,
                            ...(samplingMetadata ? { sampling: samplingMetadata } : {}),
                        },
                    })
                    .returning({ id: SignalDeliveries_Table.id });
                if (!session) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not create delivery');
                await tx.insert(SignalDeliveryOwnerKeys_Table).values({
                    userId,
                    idempotencyKey,
                    signalDeliveryId: session.id,
                    isPendingFree: !isPremium,
                });
                // Test-only historical issuance helper: a NEW check is not legacy.
                // Persist the actual current published revision rather than NULL,
                // which now correctly means an unknowable pre-migration issuance.
                const published = await tx
                    .select({ id: Signals_Table.id, revisionId: Signals_Table.publishedRevisionId })
                    .from(Signals_Table)
                    .where(
                        inArray(
                            Signals_Table.id,
                            signals.map((signal) => signal.id),
                        ),
                    )
                    .for('share');
                const revisionIds = new Map(published.map((row) => [row.id, row.revisionId]));
                if (signals.some((signal) => !revisionIds.get(signal.id))) {
                    throw new Error('Legacy integration fixture must persist issued signal revisions');
                }
                await tx.insert(ReviewChecks_Table).values(
                    signals.map((s) => ({
                        signalDeliveryId: session.id,
                        signalId: s.id,
                        signalRevisionId: revisionIds.get(s.id)!,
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
                    ...(includeEffectiveFilters ? { effectiveFilters: expandedFilters } : {}),
                };
                // Carry the correlated contract tag through both fresh issuance and persisted replay.
                const outbound = createDeliveryResult(kind, common, {
                    isPremium,
                    thresholds,
                    reviewSessionId: reviewSessionId ? logicalReview?.id : undefined,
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
