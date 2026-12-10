import { and, asc, eq, gte, inArray, lt, sql } from 'drizzle-orm';
import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { defaultReviewBatchSize, reviewBatchSizes, type ReviewBatchSize } from '@iron-bro/db/safe';
import {
    ReviewAgentAssignments_Table,
    ReviewChecks_Table,
    ReviewProfiles_Table,
    ReviewSessionSignals_Table,
    ReviewSessions_Table,
    SignalDeliveries_Table,
    SignalDeliveryOwnerKeys_Table,
    SignalSetStatistics_Table,
    SignalSets_Table,
    SignalStatistics_Table,
    Signals_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import type { McpSignalQuery } from '@iron-bro/contracts/mcp';
import {
    ExplicitReviewSignalIds_Schema,
    ReviewBatchSize_Schema,
} from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { buildSignalPredicates } from './signalPredicates.js';
import { buildThresholdPredicates, readPremiumThresholds } from './thresholdSelection.js';
import { resolveSignalFilters, type ReviewProfileFilters } from './resolveSignalFilters.js';
import { resolveSelectedSignalSets } from './resolveSignalSets.js';
import { loadReviewProfileSelection } from './reviewProfile.service.js';
import { sampleSignals, type SamplingMode } from './sampleSignals.js';
import { retryConsistentSelection } from './selectionSnapshot.js';
import { issuanceFingerprint } from './issuanceIdempotency.js';
import { collectDeliveryIncrements } from './report-statistics.js';
import { recordReviewIssuance } from './reviewSessionStatistics.service.js';
import {
    getContributionEntitlementInTransaction,
    requireContributionCapability,
} from '../contribution/contribution.service.js';
import {
    createReviewAgentAssignments,
    listReviewAgentAssignmentHandles,
    parseParallelAgents,
} from './reviewAssignments.service.js';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type FrozenInput = Omit<McpSignalQuery, 'cursor' | 'signalId'> & {
    /** Optional exact caller-ordered catalog selection. */
    signalIds?: string[];
    idempotencyKey: string;
    batchSize?: number;
    selectionLimit?: number;
    parallelAgents?: number;
    sampling?: { mode?: SamplingMode; seed?: string };
};
type FrozenReceipt = {
    requestId: string;
    reviewSessionId: string;
    signalIds: string[];
    batchSize: number;
    selectionCount: number;
    nextPosition: number;
    hasMore: boolean;
    agentAssignmentId?: string;
};
export type FrozenReviewCreated = {
    reviewSessionId: string;
    batchSize: number;
    selectionCount: number;
    selectionLimit: number | null;
    sharePath?: string;
    assignments?: Array<{ agentAssignmentId: string; slot: number; startPosition: number; endPosition: number }>;
};

/** Only the five canonical numeric sizes are accepted; never coerce or clamp. */
function parseBatchSize(value: unknown): ReviewBatchSize {
    const result = ReviewBatchSize_Schema.safeParse(value === undefined ? defaultReviewBatchSize : value);
    if (!result.success)
        throw new McpHttpError(400, 'INVALID_BATCH_SIZE', `batchSize must be exactly ${reviewBatchSizes.join(', ')}`);
    return result.data;
}

function parseSelectionLimit(value: unknown): number | null {
    if (value === undefined) return null;
    const result = z.number().int().positive().max(20000).safeParse(value);
    if (!result.success)
        throw new McpHttpError(400, 'INVALID_SELECTION_LIMIT', 'selectionLimit must be a positive integer up to 20000');
    return result.data;
}

/** Normalize explicit IDs once, before hashing or SQL; preserve first-occurrence order. */
function normalizeExplicitSignalIds(value: unknown): string[] | undefined {
    if (value === undefined) return undefined;
    const result = ExplicitReviewSignalIds_Schema.safeParse(value);
    if (!result.success)
        throw new McpHttpError(400, 'INVALID_FILTERS', 'signalIds must contain 1–100 valid catalog UUIDs');
    return [...new Set(result.data.map((id) => id.toLowerCase()))];
}

/**
 * Build an immutable ordered selection under one REPEATABLE READ MVCC snapshot.
 * There is deliberately NO signal delivery, check, or served-statistic write here:
 * membership in a planned review creates no reporting obligations.
 * Child F/G can wire this to the lifecycle without recomputing eligibility.
 */
export async function createFrozenReviewSelection(
    input: FrozenInput,
    userId: string,
    isPremium: boolean,
): Promise<FrozenReviewCreated> {
    const creationKey = z.uuid().parse(input.idempotencyKey).toLowerCase();
    const batchSize = parseBatchSize(input.batchSize);
    const selectionLimit = parseSelectionLimit(input.selectionLimit);
    const parallelAgents = parseParallelAgents(input.parallelAgents);
    const explicitSignalIds = normalizeExplicitSignalIds(input.signalIds);
    const {
        batchSize: _batchSize,
        selectionLimit: _selectionLimit,
        parallelAgents: _agents,
        idempotencyKey: _key,
        signalIds: _signalIds,
        sampling,
        ...raw
    } = input;
    if (explicitSignalIds && sampling)
        throw new McpHttpError(400, 'INVALID_FILTERS', 'Exact signalIds cannot be combined with sampling');
    if (explicitSignalIds && selectionLimit !== null && selectionLimit < explicitSignalIds.length)
        throw new McpHttpError(400, 'INVALID_SELECTION_LIMIT', 'selectionLimit cannot truncate explicit signalIds');
    // Canonicalize explicit ordered IDs before computing replay fingerprints.
    const fingerprint = issuanceFingerprint({
        queryIntent: {
            ...raw,
            ...(explicitSignalIds ? { signalIds: explicitSignalIds } : {}),
            batchSize,
            // Profile defaults are part of intent when batchSize was omitted.
            ...(raw.reviewProfileId && input.batchSize === undefined ? { profileBatchSize: true } : {}),
            selectionLimit,
            sampling,
            ...(parallelAgents > 1 ? { parallelAgents } : {}),
        },
        reviewSessionId: 'new',
        isPremium,
    });
    if ('cursor' in raw) throw new McpHttpError(400, 'INVALID_CURSOR', 'Frozen selections do not accept a cursor');
    if (!explicitSignalIds && !raw.category && !raw.area && !raw.setId && !raw.categories?.length && !raw.areas?.length && !raw.setIds?.length && !raw.reviewProfileId)
        throw new McpHttpError(400, 'FILTER_REQUIRED', 'Specify a category, area, set, signalIds, or Review Profile');
    if (sampling && !isPremium)
        throw new McpHttpError(
            403,
            'CONTRIBUTION_RESTRICTED',
            'Sampling is unavailable during the 24-hour restriction',
        );
    if (
        sampling?.seed !== undefined &&
        (typeof sampling.seed !== 'string' || !sampling.seed.trim() || sampling.seed.length > 128)
    )
        throw new McpHttpError(400, 'INVALID_SAMPLING_SEED', 'Sampling seed must be 1–128 characters');
    return retryConsistentSelection(() =>
        db.transaction(
            async (tx) => {
                // Owner-row lock precedes ALL review locks. A concurrent restriction
                // write changes that row's MVCC version; RR aborts with 40001
                // and retryConsistentSelection retries the entire transaction.
                if (parallelAgents > 1) await getContributionEntitlementInTransaction(tx, userId);
                await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`review-owner:${userId}`}, 0))`);
                const [existing] = await tx
                    .select()
                    .from(ReviewSessions_Table)
                    .where(
                        and(eq(ReviewSessions_Table.userId, userId), eq(ReviewSessions_Table.creationKey, creationKey)),
                    )
                    .limit(1);
                if (existing) {
                    if (existing.creationFingerprint !== fingerprint)
                        throw new McpHttpError(
                            409,
                            'IDEMPOTENCY_KEY_REUSED',
                            'Review creation key was used for a different selection',
                        );
                    return {
                        reviewSessionId: existing.id,
                        batchSize: existing.batchSize,
                        selectionCount: existing.selectionCount,
                        selectionLimit: existing.selectionLimit,
                        ...(parallelAgents > 1
                            ? { assignments: await listReviewAgentAssignmentHandles(tx, existing.id) }
                            : {}),
                    };
                }
                // An idempotent replay is recovery, not creation: don't strand an
                // existing assignment when a restriction starts after it was made.
                // The owner row was locked BEFORE the review/session lock above.
                if (parallelAgents > 1) await requireContributionCapability(tx, userId, 'review:create-distributed');
                // #132 requires at most one open logical review per owner. A single
                // review can later own multiple distributed agent assignments (#146).
                // All sessions are frozen at creation.
                const [active] = await tx
                    .select({ id: ReviewSessions_Table.id })
                    .from(ReviewSessions_Table)
                    .where(and(eq(ReviewSessions_Table.userId, userId), eq(ReviewSessions_Table.status, 'open')))
                    .limit(1);
                if (active)
                    throw new McpHttpError(
                        409,
                        'REVIEW_ALREADY_OPEN',
                        'An open review already exists; resume or close it before starting a new review',
                    );
                const [user] = await tx
                    .select({ id: Users_Table.id })
                    .from(Users_Table)
                    .where(eq(Users_Table.id, userId))
                    .limit(1);
                if (!user) throw new McpHttpError(403, 'UNKNOWN_USER', 'Account is not provisioned');
                if (isPremium) await requireContributionCapability(tx, userId, 'signals:premium-delivery');
                if (sampling) await requireContributionCapability(tx, userId, 'review:sample-signals');

                let savedProfile: typeof ReviewProfiles_Table.$inferSelect | undefined;
                if (raw.reviewProfileId) {
                    await requireContributionCapability(tx, userId, 'signals:use-saved-profile');
                    [savedProfile] = await tx
                        .select()
                        .from(ReviewProfiles_Table)
                        .where(
                            and(
                                eq(ReviewProfiles_Table.id, raw.reviewProfileId),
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
                const config = profileSelection?.config;
                // Explicit start_review batchSize wins over the shared saved batch-size default.
                const effectiveBatchSize =
                    input.batchSize === undefined ? parseBatchSize(config?.defaultBatchSize) : batchSize;
                const defaults = config
                    ? ({ ...config, size: config.defaultBatchSize } satisfies ReviewProfileFilters)
                    : undefined;
                const { effective } = resolveSignalFilters(raw, defaults);
                const hasStack =
                    effective.architectureStyles?.length ||
                    Object.values(effective.projectContext ?? {}).some(
                        (value) => Array.isArray(value) && value.length > 0,
                    );
                if (
                    !explicitSignalIds &&
                    !effective.signalId &&
                    !effective.category &&
                    !effective.area &&
                    !effective.setId &&
                    !effective.categories?.length &&
                    !effective.areas?.length &&
                    !effective.setIds?.length &&
                    !(savedProfile && hasStack)
                )
                    throw new McpHttpError(400, 'FILTER_REQUIRED', 'Review Profile has no eligible selection filters');

                const selectedSetIds = effective.setIds ?? (effective.setId ? [effective.setId] : []);
                const privateSetIds = savedProfile && raw.setIds === undefined && raw.setId === undefined
                    ? profileSelection!.privateSetIds
                    : (await resolveSelectedSignalSets(
                        tx as unknown as typeof db, userId, selectedSetIds,
                    )).privateSetIds;
                if (privateSetIds.length)
                    await requireContributionCapability(tx, userId, 'signals:use-saved-profile');
                const thresholds = isPremium
                    ? await readPremiumThresholds(tx as unknown as typeof db, userId)
                    : undefined;
                const predicates = [
                    ...buildSignalPredicates(effective, privateSetIds),
                    ...buildThresholdPredicates(thresholds?.rules ?? []),
                ];
                let orderedIds: string[];
                let provenance: ReturnType<typeof sampleSignals> | undefined;
                if (explicitSignalIds) {
                    // Validate ALL IDs under the same owner/policy/MVCC snapshot.
                    // The shared schema caps the raw list at 100 UUIDs, so a
                    // single parameterized query is sufficient.
                    const matches = await tx
                        .select({ id: Signals_Table.id })
                        .from(Signals_Table)
                        .where(and(...predicates, inArray(Signals_Table.id, explicitSignalIds)));
                    if (matches.length !== explicitSignalIds.length)
                        throw new McpHttpError(
                            400,
                            'SIGNALS_NOT_ELIGIBLE',
                            'One or more selected signals are unavailable or incompatible with review filters',
                        );
                    orderedIds = explicitSignalIds;
                } else {
                    // Generic discovery preserves its original category/index order.
                    const candidates = await tx
                        .select({
                            id: Signals_Table.id,
                            category: Signals_Table.category,
                            areas: Signals_Table.areas,
                        })
                        .from(Signals_Table)
                        .where(and(...predicates))
                        .orderBy(asc(Signals_Table.category), asc(Signals_Table.index), asc(Signals_Table.id));
                    if (candidates.length > 20000)
                        throw new McpHttpError(
                            413,
                            'SELECTION_TOO_LARGE',
                            'Narrow the review to at most 20000 signals',
                        );
                    if (!candidates.length)
                        throw new McpHttpError(404, 'NO_SIGNALS', 'No eligible signals for this review');

                    orderedIds = candidates.map((candidate) => candidate.id);
                    if (sampling) {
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
                                    ...(savedProfile
                                        ? [eq(SignalDeliveries_Table.reviewProfileId, savedProfile.id)]
                                        : []),
                                    ...predicates,
                                ),
                            );
                        provenance = sampleSignals(
                            candidates,
                            history,
                            sampling.mode ?? config?.defaultMode ?? 'random',
                            candidates.length,
                            sampling.seed ?? randomBytes(16).toString('hex'),
                            new Set(),
                            Boolean(effective.category || effective.categories?.length === 1),
                        );
                        orderedIds = provenance.ids;
                    }
                    if (selectionLimit !== null) orderedIds = orderedIds.slice(0, selectionLimit);
                }
                if (parallelAgents > orderedIds.length)
                    throw new McpHttpError(400, 'ASSIGNMENT_OVERSUBSCRIBED', 'More assignments than frozen signals');
                const token = isPremium ? null : randomBytes(32).toString('hex');
                const [session] = await tx
                    .insert(ReviewSessions_Table)
                    .values({
                        userId,
                        createdTier: isPremium ? 'premium' : 'free',
                        visibility: isPremium ? 'private' : 'unlisted',
                        shareTokenHash: token ? createHash('sha256').update(token).digest('hex') : null,
                        reviewProfileId: savedProfile?.id ?? null,
                        profileSnapshot: config && savedProfile ? { ...config, revision: savedProfile.revision } : null,
                        batchSize: effectiveBatchSize,
                        creationKey,
                        creationFingerprint: fingerprint,
                        selectionLimit,
                        selectionCount: orderedIds.length,
                        nextPosition: 0,
                        selectionSnapshot: {
                            filters: effective,
                            profileRevision: savedProfile?.revision ?? null,
                            thresholds: thresholds ?? null,
                            privateSetIds,
                            sampling: provenance ?? null,
                        },
                    })
                    .returning({ id: ReviewSessions_Table.id });
                if (!session) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Could not create review');
                // Bound parameter count and avoid a huge single INSERT for large selections.
                for (let offset = 0; offset < orderedIds.length; offset += 500) {
                    await tx.insert(ReviewSessionSignals_Table).values(
                        orderedIds.slice(offset, offset + 500).map((signalId, i) => ({
                            reviewSessionId: session.id,
                            signalId,
                            position: offset + i,
                        })),
                    );
                }
                // Assignment handles, not signal deliveries. No statistics or
                // report obligations arise from this insert.
                const assignments =
                    parallelAgents > 1
                        ? await createReviewAgentAssignments(tx, session.id, orderedIds.length, parallelAgents)
                        : undefined;
                return {
                    reviewSessionId: session.id,
                    batchSize: effectiveBatchSize,
                    selectionCount: orderedIds.length,
                    selectionLimit,
                    ...(assignments ? { assignments } : {}),
                    ...(token ? { sharePath: `/reviews/share/${token}` } : {}),
                };
            },
            { isolationLevel: 'repeatable read' },
        ),
    );
}

const receiptSchema = z
    .object({
        requestId: z.uuid(),
        reviewSessionId: z.uuid(),
        signalIds: z.array(z.uuid()).max(50),
        batchSize: ReviewBatchSize_Schema,
        selectionCount: z.number().int().nonnegative(),
        nextPosition: z.number().int().nonnegative(),
        hasMore: z.boolean(),
        agentAssignmentId: z.uuid().optional(),
    })
    .strict();

/**
 * Claim a contiguous position range and issue a REAL delivery atomically.
 * A retry with the same key returns its stored receipt, without advancing.
 * Row locking on review_sessions serializes distinct-key calls for the same
 * sequential review. A future assignment cursor can reuse the same positions.
 */
export async function issueFrozenReviewBatch(
    reviewSessionId: string,
    userId: string,
    idempotencyKey: string,
    agentAssignmentId?: string,
): Promise<FrozenReceipt> {
    const normalizedKey = z.uuid().parse(idempotencyKey).toLowerCase();
    const parsedAssignment = agentAssignmentId === undefined ? null : z.uuid().safeParse(agentAssignmentId);
    if (parsedAssignment && !parsedAssignment.success)
        throw new McpHttpError(400, 'INVALID_ASSIGNMENT_ID', 'agentAssignmentId must be a UUID');
    const normalizedAssignmentId = parsedAssignment?.data.toLowerCase();
    const fingerprint = issuanceFingerprint({
        queryIntent: {
            frozenReview: true,
            ...(normalizedAssignmentId ? { agentAssignmentId: normalizedAssignmentId } : {}),
        },
        reviewSessionId,
        isPremium: null,
        sampling: null,
    });
    // Frozen membership is immutable; the locked logical review row serializes
    // assignment issuance. READ COMMITTED refreshes aggregate rows after lock
    // waits, avoiding stale REPEATABLE READ snapshots with parallel agents.
    return retryConsistentSelection(() =>
        db.transaction(
            async (tx) => {
                // Canonical lock order: owner -> idempotency -> review -> assignment
                // -> ordered signal SHARE locks -> ordered statistics. A report first
                // locks this SAME owner row before scoring/review/signal locks.
                // Do not take the global scoring advisory lock here: it serializes
                // unrelated owners, and row-level FOR SHARE already linearizes
                // publication against the checks inserted below.
                // This is a recovery operation even if contribution is restricted.
                await getContributionEntitlementInTransaction(tx, userId);
                await tx.execute(
                    sql`SELECT pg_advisory_xact_lock(hashtextextended(${userId + ':' + normalizedKey}, 0))`,
                );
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
                            eq(SignalDeliveryOwnerKeys_Table.idempotencyKey, normalizedKey),
                        ),
                    )
                    .limit(1);
                if (prior) {
                    if (prior.issuanceFingerprint !== fingerprint)
                        throw new McpHttpError(
                            409,
                            'IDEMPOTENCY_KEY_REUSED',
                            'Idempotency key was used for a different request',
                        );
                    return receiptSchema.parse(prior.issuanceResponse);
                }
                const [session] = await tx
                    .select()
                    .from(ReviewSessions_Table)
                    .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
                    .for('update')
                    .limit(1);
                if (!session) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
                if (session.status !== 'open')
                    throw new McpHttpError(
                        409,
                        session.status === 'completed' ? 'REVIEW_COMPLETED' : 'REVIEW_CLOSED',
                        session.status === 'completed'
                            ? 'This review is completed; no further signals will be issued'
                            : 'This review was closed; start a new review to continue',
                        { reviewSessionId: session.id, status: session.status },
                    );
                // Existing work remains resumable during a later contribution restriction.
                const [anyAssignment] = await tx
                    .select({ id: ReviewAgentAssignments_Table.id })
                    .from(ReviewAgentAssignments_Table)
                    .where(eq(ReviewAgentAssignments_Table.reviewSessionId, session.id))
                    .limit(1);
                if (anyAssignment && !normalizedAssignmentId)
                    throw new McpHttpError(400, 'ASSIGNMENT_REQUIRED', 'agentAssignmentId required for this review');
                if (!anyAssignment && normalizedAssignmentId)
                    throw new McpHttpError(400, 'ASSIGNMENT_NOT_APPLICABLE', 'Sequential review has no assignments');
                const [assignment] = normalizedAssignmentId
                    ? await tx
                          .select()
                          .from(ReviewAgentAssignments_Table)
                          .where(
                              and(
                                  eq(ReviewAgentAssignments_Table.id, normalizedAssignmentId!),
                                  eq(ReviewAgentAssignments_Table.reviewSessionId, session.id),
                              ),
                          )
                          .for('update')
                          .limit(1)
                    : [];
                if (normalizedAssignmentId && !assignment)
                    throw new McpHttpError(404, 'ASSIGNMENT_NOT_FOUND', 'Assignment not found in this review');
                // EVERY actual sequential delivery must be fully reported before
                // advancing, regardless of subscription / High Ground entitlement.
                // "isReported" includes all required context, not only check states.
                const [pendingReviewDelivery] = await tx
                    .select({ id: SignalDeliveries_Table.id })
                    .from(SignalDeliveries_Table)
                    .where(
                        and(
                            eq(SignalDeliveries_Table.reviewSessionId, session.id),
                            assignment
                                ? eq(SignalDeliveries_Table.agentAssignmentId, assignment.id)
                                : sql`${SignalDeliveries_Table.agentAssignmentId} IS NULL`,
                            eq(SignalDeliveries_Table.isReported, false),
                        ),
                    )
                    .limit(1);
                if (pendingReviewDelivery) {
                    const unresolved = await tx
                        .select({ signalId: ReviewChecks_Table.signalId })
                        .from(ReviewChecks_Table)
                        .where(
                            and(
                                eq(ReviewChecks_Table.signalDeliveryId, pendingReviewDelivery.id),
                                eq(ReviewChecks_Table.checkStatus, 'served'),
                            ),
                        );
                    const [pendingContext] = await tx
                        .select({ projectContext: SignalDeliveries_Table.projectContext })
                        .from(SignalDeliveries_Table)
                        .where(eq(SignalDeliveries_Table.id, pendingReviewDelivery.id));
                    throw new McpHttpError(
                        409,
                        'REPORT_REQUIRED',
                        `Report the previous delivery ${pendingReviewDelivery.id} before requesting the next batch`,
                        {
                            requestId: pendingReviewDelivery.id,
                            outstandingCount: unresolved.length,
                            signalIds: unresolved.map((c) => c.signalId),
                            missingProjectContext: [
                                'languages',
                                'frameworks',
                                'runtimes',
                                'ecosystems',
                                'tools',
                                'agentEnvironments',
                            ].filter((k) => !(k in (pendingContext?.projectContext ?? {}))),
                        },
                    );
                }
                if (session.createdTier === 'free' && !assignment) {
                    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${'free:' + userId}, 0))`);
                    const [pending] = await tx
                        .select({ id: SignalDeliveryOwnerKeys_Table.signalDeliveryId })
                        .from(SignalDeliveryOwnerKeys_Table)
                        .where(
                            and(
                                eq(SignalDeliveryOwnerKeys_Table.userId, userId),
                                eq(SignalDeliveryOwnerKeys_Table.isPendingFree, true),
                            ),
                        )
                        .limit(1);
                    if (pending)
                        throw new McpHttpError(409, 'REPORT_REQUIRED', 'Report the pending Free delivery first');
                }
                const start = assignment ? assignment.nextPosition : session.nextPosition;
                const rangeEnd = assignment ? assignment.endPosition : session.selectionCount;
                if (start >= rangeEnd)
                    throw new McpHttpError(
                        409,
                        assignment ? 'ASSIGNMENT_COMPLETE' : 'REVIEW_EXHAUSTED',
                        assignment
                            ? 'This assignment has finished issuing all frozen checks; other assignments may still be active'
                            : 'All frozen checks have been issued; report the final delivery to complete the review',
                        { reviewSessionId: session.id, status: 'issued', agentAssignmentId: assignment?.id ?? null },
                    );
                const end = Math.min(start + session.batchSize, rangeEnd);
                const rows = await tx
                    .select({
                        signalId: ReviewSessionSignals_Table.signalId,
                        position: ReviewSessionSignals_Table.position,
                    })
                    .from(ReviewSessionSignals_Table)
                    .where(
                        and(
                            eq(ReviewSessionSignals_Table.reviewSessionId, session.id),
                            gte(ReviewSessionSignals_Table.position, start),
                            lt(ReviewSessionSignals_Table.position, end),
                        ),
                    )
                    .orderBy(asc(ReviewSessionSignals_Table.position));
                if (rows.length !== end - start || rows.some((row, index) => row.position !== start + index))
                    throw new McpHttpError(500, 'SNAPSHOT_CORRUPTED', 'Frozen selection is missing a position');
                const signalIds = rows.map((row) => row.signalId);
                const snapshot = session.selectionSnapshot;
                const filterSnapshot = snapshot.filters as { setId?: string; setIds?: string[] } | undefined;
                const snapshotSetIds = filterSnapshot?.setIds ?? (filterSnapshot?.setId ? [filterSnapshot.setId] : []);
                const privateIds = (snapshot.privateSetIds as string[] | undefined) ??
                    (snapshot.privateSet && filterSnapshot?.setId ? [filterSnapshot.setId] : []);
                // Legacy scalar delivery statistic FK can only represent one curated set.
                // Multi-set provenance is retained in the immutable selection snapshot.
                const curatedSetId = snapshotSetIds.length === 1 && !privateIds.includes(snapshotSetIds[0]!)
                    ? snapshotSetIds[0]! : null;
                // Score rebuild takes a SHARE table lock on review_checks
                // before updating signal rows. Reserve the compatible write
                // intent BEFORE acquiring signal FOR SHARE locks; otherwise a
                // rebuild could hold table SHARE and wait on our signal lock,
                // while our later INSERT waits on its table SHARE (40P01).
                // ROW EXCLUSIVE is compatible with other ordinary issues and
                // reports, so unrelated owners remain parallel.
                await tx.execute(sql`LOCK TABLE ${ReviewChecks_Table} IN ROW EXCLUSIVE MODE`);
                // Delivery and set-statistics foreign keys acquire KEY SHARE on
                // the curated Set. Reserve it BEFORE Signal FOR SHARE locks.
                // Otherwise another owner's report could hold the Set FOR UPDATE,
                // wait for our Signal, and block our later FK lock (40P01).
                if (curatedSetId) {
                    const [set] = await tx
                        .select({ id: SignalSets_Table.id })
                        .from(SignalSets_Table)
                        .where(eq(SignalSets_Table.id, curatedSetId))
                        .for('key share');
                    if (!set)
                        throw new McpHttpError(409, 'SIGNAL_SET_MISSING', 'Selected public Signal Set is unavailable');
                }
                // Linearize publication against issuance. FOR SHARE waits for
                // concurrent editors holding an UPDATE lock and blocks them
                // until the check-to-revision mapping has committed.
                const published = await tx
                    .select({ id: Signals_Table.id, revisionId: Signals_Table.publishedRevisionId })
                    .from(Signals_Table)
                    .where(inArray(Signals_Table.id, signalIds))
                    .orderBy(asc(Signals_Table.id))
                    .for('share');
                const revisions = new Map(published.map(({ id, revisionId }) => [id, revisionId]));
                if (published.length !== signalIds.length || signalIds.some((id) => !revisions.get(id)))
                    throw new McpHttpError(
                        409,
                        'SIGNAL_REVISION_UNAVAILABLE',
                        'A selected signal has no published revision; apply the revision migration before issuing',
                    );
                const [delivery] = await tx
                    .insert(SignalDeliveries_Table)
                    .values({
                        reviewSessionId: session.id,
                        agentAssignmentId: assignment?.id ?? null,
                        reviewProfileId: session.reviewProfileId,
                        signalSetId: curatedSetId,
                        selectionSnapshot: snapshot,
                        isPremium: session.createdTier === 'premium',
                        idempotencyKey: normalizedKey,
                        issuanceFingerprint: fingerprint,
                    })
                    .returning({ id: SignalDeliveries_Table.id });
                if (!delivery) throw new McpHttpError(500, 'PERSISTENCE_FAILED', 'Delivery insert failed');
                // Durable account-wide replay/collision gate. A row-level unique index
                // prevents same-key reuse across different reviews and races.
                await tx.insert(SignalDeliveryOwnerKeys_Table).values({
                    userId,
                    idempotencyKey: normalizedKey,
                    signalDeliveryId: delivery.id,
                    isPendingFree: session.createdTier === 'free' && !assignment,
                });
                await tx.insert(ReviewChecks_Table).values(
                    signalIds.map((signalId) => ({
                        signalDeliveryId: delivery.id,
                        signalId,
                        signalRevisionId: revisions.get(signalId)!,
                    })),
                );
                await recordReviewIssuance(tx, session.id, signalIds);
                await tx
                    .insert(SignalStatistics_Table)
                    .values(collectDeliveryIncrements([...signalIds].sort()))
                    .onConflictDoUpdate({
                        target: [
                            SignalStatistics_Table.signalId,
                            SignalStatistics_Table.parameter,
                            SignalStatistics_Table.value,
                        ],
                        set: { count: sql`${SignalStatistics_Table.count} + excluded.count` },
                    });
                if (curatedSetId)
                    await tx
                        .insert(SignalSetStatistics_Table)
                        .values({
                            setId: curatedSetId,
                            deliveryCount: 1,
                        })
                        .onConflictDoUpdate({
                            target: SignalSetStatistics_Table.setId,
                            set: { deliveryCount: sql`${SignalSetStatistics_Table.deliveryCount} + 1` },
                        });
                if (assignment)
                    await tx
                        .update(ReviewAgentAssignments_Table)
                        .set({ nextPosition: end })
                        .where(eq(ReviewAgentAssignments_Table.id, assignment.id));
                else
                    await tx
                        .update(ReviewSessions_Table)
                        .set({ nextPosition: end })
                        .where(eq(ReviewSessions_Table.id, session.id));
                const receipt: FrozenReceipt = {
                    requestId: delivery.id,
                    reviewSessionId: session.id,
                    signalIds,
                    batchSize: session.batchSize,
                    selectionCount: session.selectionCount,
                    nextPosition: end,
                    hasMore: end < rangeEnd,
                    ...(assignment ? { agentAssignmentId: assignment.id } : {}),
                };
                await tx
                    .update(SignalDeliveries_Table)
                    .set({ issuanceResponse: receipt })
                    .where(eq(SignalDeliveries_Table.id, delivery.id));
                return receiptSchema.parse(receipt);
            },
            { isolationLevel: 'read committed' },
        ),
    );
}

/** Read the immutable IDs and positions; never recalculate active eligibility. */
export async function listFrozenReviewSelection(reviewSessionId: string, userId: string) {
    const [owner] = await db
        .select({ id: ReviewSessions_Table.id })
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
        .limit(1);
    if (!owner) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
    return db
        .select({
            signalId: ReviewSessionSignals_Table.signalId,
            position: ReviewSessionSignals_Table.position,
        })
        .from(ReviewSessionSignals_Table)
        .where(eq(ReviewSessionSignals_Table.reviewSessionId, reviewSessionId))
        .orderBy(asc(ReviewSessionSignals_Table.position));
}

/** Service-level entrypoint for G: one frozen selection, one initial sequential
 * delivery. Distributed start creates only assignment handles (zero issuance).
 * The creation key is reused as the deterministic first-delivery key, so a
 * transport retry cannot duplicate issuance even across process restarts.
 */
export async function startReviewLifecycle(input: FrozenInput, userId: string, isPremium: boolean) {
    const created = await createFrozenReviewSelection(input, userId, isPremium);
    if (created.assignments?.length) return { review: created, firstBatch: null };
    const firstBatch = await issueFrozenReviewBatch(created.reviewSessionId, userId, input.idempotencyKey);
    return { review: created, firstBatch };
}
