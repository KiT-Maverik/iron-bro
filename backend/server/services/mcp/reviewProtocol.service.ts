import { and, eq, inArray } from 'drizzle-orm';
import {
    ReviewChecks_Table,
    ReviewSessions_Table,
    SignalRevisions_Table,
    Signals_Table,
} from '@iron-bro/db/restricted';
import {
    StartReview_Output_Schema,
    NextBatch_Output_Schema,
    GetCurrentReviewSession_Output_Schema,
    GetPendingSignals_Output_Schema,
    ReviewProgress_Schema,
} from '@iron-bro/contracts/mcp';
import type {
    StartReview_Input,
    NextBatch_Input,
    GetPendingSignals_Input,
    CloseReview_Input,
} from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { projection } from './mcp.service.js';
import { projectIssuedSignalRevision } from './issuedSignalRevision.service.js';
import { startReviewLifecycle, issueFrozenReviewBatch } from './frozenReviewSelection.service.js';
import {
    getCurrentReviewAssignmentProgress,
    getPendingAssignmentChecks,
    getReviewAssignmentProgress,
} from './reviewAssignments.service.js';
import { closeReviewSession } from './reviewSession.service.js';
import { getContributionEntitlement } from '../contribution/contribution.service.js';
import { McpHttpError } from './mcp.errors.js';

/** Recover immutable issued content by check ID, never by current catalog state. */
async function issuedSignals(requestId: string, signalIds: string[]) {
    if (!signalIds.length) return [];
    const rows = await db
        .select({
            ...projection,
            signalRevisionId: ReviewChecks_Table.signalRevisionId,
            revisionNumber: SignalRevisions_Table.revisionNumber,
            revisionPublishedAt: SignalRevisions_Table.publishedAt,
            revisionContent: SignalRevisions_Table.content,
        })
        .from(ReviewChecks_Table)
        .innerJoin(Signals_Table, eq(ReviewChecks_Table.signalId, Signals_Table.id))
        .leftJoin(SignalRevisions_Table, eq(ReviewChecks_Table.signalRevisionId, SignalRevisions_Table.id))
        .where(
            and(eq(ReviewChecks_Table.signalDeliveryId, requestId), inArray(ReviewChecks_Table.signalId, signalIds)),
        );
    const map = new Map(
        rows.map((row) => {
            const { signalRevisionId, revisionNumber, revisionPublishedAt, revisionContent, ...live } = row;
            return [
                live.id,
                projectIssuedSignalRevision(
                    { signalRevisionId, revisionNumber, revisionPublishedAt, revisionContent },
                    live,
                ),
            ] as const;
        }),
    );
    const ordered = signalIds.map((id) => map.get(id));
    if (ordered.some((signal) => !signal))
        throw new McpHttpError(409, 'ISSUED_SIGNAL_MISSING', 'An issued check or signal is no longer available');
    return ordered.filter((signal): signal is NonNullable<typeof signal> => Boolean(signal));
}

function projectReviewProgress(result: Awaited<ReturnType<typeof getReviewAssignmentProgress>>) {
    return ReviewProgress_Schema.parse({
        ...result,
        assignments: result.assignments.map(({ canIssueNext, ...assignment }) => ({
            ...assignment,
            nextBatchAvailable: canIssueNext,
        })),
    });
}

async function progress(reviewSessionId: string, userId: string) {
    return projectReviewProgress(await getReviewAssignmentProgress(reviewSessionId, userId));
}

/**
 * Session creation is idempotent at the database layer. The distributed
 * starter receives ONLY opaque assignment handles, never other agents' data.
 */
export async function startReview(input: StartReview_Input, userId: string) {
    // Creation retries retain the original tier even after a restriction.
    // New creation is re-authorized by the frozen-selection transaction.
    const [prior] = await db
        .select({ createdTier: ReviewSessions_Table.createdTier })
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.userId, userId), eq(ReviewSessions_Table.creationKey, input.idempotencyKey)))
        .limit(1);
    const highGround = prior
        ? prior.createdTier === 'premium'
        : (await getContributionEntitlement(userId)).tier === 'the-high-ground';
    const { review, firstBatch } = await startReviewLifecycle(input, userId, highGround);
    const current = await progress(review.reviewSessionId, userId);
    const assignments =
        review.assignments?.map(({ agentAssignmentId, slot }) => ({
            agentAssignmentId,
            slot,
            command: `Do Iron Bro review; use reviewSessionId ${review.reviewSessionId} and agentAssignmentId ${agentAssignmentId}. Call get_pending_signals to resume, then next_batch with a fresh UUID idempotencyKey to start.`,
        })) ?? [];
    return StartReview_Output_Schema.parse({
        mode: assignments.length ? 'distributed' : 'sequential',
        reviewSessionId: review.reviewSessionId,
        batchSize: review.batchSize,
        selectionCount: review.selectionCount,
        ...(firstBatch
            ? {
                  requestId: firstBatch.requestId,
                  signals: await issuedSignals(firstBatch.requestId, firstBatch.signalIds),
              }
            : {}),
        assignments,
        progress: current,
        ...(review.sharePath ? { sharePath: review.sharePath } : {}),
    });
}

export async function nextReviewBatch(input: NextBatch_Input, userId: string) {
    const current = await progress(input.reviewSessionId, userId);
    const assignment = input.agentAssignmentId
        ? current.assignments.find(({ agentAssignmentId }) => agentAssignmentId === input.agentAssignmentId)
        : null;
    if (current.assignments.length && !input.agentAssignmentId)
        throw new McpHttpError(400, 'ASSIGNMENT_REQUIRED', 'Distributed reviews require agentAssignmentId');
    if (!current.assignments.length && input.agentAssignmentId)
        throw new McpHttpError(400, 'ASSIGNMENT_NOT_APPLICABLE', 'Sequential reviews omit agentAssignmentId');
    if (input.agentAssignmentId && !assignment)
        throw new McpHttpError(404, 'ASSIGNMENT_NOT_FOUND', 'Assignment does not belong to this review');
    // Always ask the DB for the idempotent receipt FIRST. An exact retry of
    // the final issuance must return its ORIGINAL requestId even if the review
    // auto-completed after reporting it. A new key at exhaustion is terminal.
    let receipt;
    try {
        receipt = await issueFrozenReviewBatch(
            input.reviewSessionId,
            userId,
            input.idempotencyKey,
            input.agentAssignmentId,
        );
    } catch (error) {
        const scopeNotIssued = assignment ? assignment.notIssued : current.notIssued;
        const scopePending = assignment ? assignment.pending : current.pending;
        if (
            error instanceof McpHttpError &&
            ['REVIEW_EXHAUSTED', 'ASSIGNMENT_COMPLETE', 'REVIEW_COMPLETED'].includes(error.code) &&
            scopeNotIssued === 0 &&
            scopePending === 0
        ) {
            return NextBatch_Output_Schema.parse({
                status: 'complete',
                reviewSessionId: input.reviewSessionId,
                ...(input.agentAssignmentId ? { agentAssignmentId: input.agentAssignmentId } : {}),
                signals: [],
                progress: current,
            });
        }
        throw error;
    }
    return NextBatch_Output_Schema.parse({
        status: 'delivery',
        reviewSessionId: input.reviewSessionId,
        ...(input.agentAssignmentId ? { agentAssignmentId: input.agentAssignmentId } : {}),
        requestId: receipt.requestId,
        signals: await issuedSignals(receipt.requestId, receipt.signalIds),
        progress: await progress(input.reviewSessionId, userId),
    });
}

/** No arguments, no signal IDs, no request IDs, scoped by verified MCP user. */
export async function getCurrentReviewSession(_input: Record<string, never>, userId: string) {
    const result = await getCurrentReviewAssignmentProgress(userId);
    return GetCurrentReviewSession_Output_Schema.parse({
        review: result.review ? projectReviewProgress(result.review) : null,
    });
}

/** Pure read/recovery path. Rejects absent or cross-assignment scope BEFORE data retrieval. */
export async function getPendingReviewSignals(input: GetPendingSignals_Input, userId: string) {
    const deliveries = await getPendingAssignmentChecks(input.reviewSessionId, userId, input.agentAssignmentId);
    return GetPendingSignals_Output_Schema.parse({
        reviewSessionId: input.reviewSessionId,
        ...(input.agentAssignmentId ? { agentAssignmentId: input.agentAssignmentId } : {}),
        deliveries,
        nextStep: deliveries.length
            ? 'Inspect or recover these checks; report each group with its ORIGINAL requestId before next_batch.'
            : 'No pending checks. Call next_batch for a new issuance, or close_review if finished.',
    });
}

export async function closeReview(input: CloseReview_Input, userId: string) {
    return closeReviewSession(input.reviewSessionId, userId, input.idempotencyKey);
}
