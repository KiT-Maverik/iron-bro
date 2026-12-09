import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import {
    ReviewAgentAssignments_Table,
    ReviewChecks_Table,
    ReviewSessions_Table,
    ReviewSessionSignals_Table,
    SignalDeliveries_Table,
    SignalRevisions_Table,
    Signals_Table,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';
import { projection } from './mcp.service.js';
import { projectIssuedSignalRevision } from './issuedSignalRevision.service.js';

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Conservative capacity cap, NOT a limit on signals per assignment. */
export const MAX_PARALLEL_AGENTS = 64;

export function parseParallelAgents(value: unknown): number {
    if (value === undefined) return 1;
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 1 || value > MAX_PARALLEL_AGENTS)
        throw new McpHttpError(
            400,
            'INVALID_PARALLEL_AGENTS',
            `parallelAgents must be an integer from 1 to ${MAX_PARALLEL_AGENTS}`,
        );
    return value;
}

export function partitionReviewAssignments(total: number, parallelAgents: number) {
    if (!Number.isSafeInteger(total) || total < 1 || total > 20000)
        throw new McpHttpError(400, 'INVALID_SELECTION', 'Frozen selection must contain 1–20000 signals');
    if (!Number.isSafeInteger(parallelAgents) || parallelAgents < 2 || parallelAgents > MAX_PARALLEL_AGENTS)
        throw new McpHttpError(400, 'INVALID_PARALLEL_AGENTS', 'Distributed reviews require 2–64 assignments');
    if (parallelAgents > total)
        throw new McpHttpError(400, 'ASSIGNMENT_OVERSUBSCRIBED', 'More assignments than frozen signals');
    const base = Math.floor(total / parallelAgents);
    const remainder = total % parallelAgents;
    let position = 0;
    return Array.from({ length: parallelAgents }, (_, index) => {
        const startPosition = position;
        position += base + (index < remainder ? 1 : 0);
        return { slot: index + 1, startPosition, endPosition: position, nextPosition: startPosition };
    });
}

export async function createReviewAgentAssignments(
    tx: Transaction,
    reviewSessionId: string,
    total: number,
    parallelAgents: number,
) {
    const ranges = partitionReviewAssignments(total, parallelAgents);
    return tx
        .insert(ReviewAgentAssignments_Table)
        .values(ranges.map((range) => ({ reviewSessionId, ...range })))
        .returning({
            agentAssignmentId: ReviewAgentAssignments_Table.id,
            slot: ReviewAgentAssignments_Table.slot,
            startPosition: ReviewAgentAssignments_Table.startPosition,
            endPosition: ReviewAgentAssignments_Table.endPosition,
        });
}

export async function listReviewAgentAssignmentHandles(tx: Transaction, reviewSessionId: string) {
    const rows = await tx
        .select({
            agentAssignmentId: ReviewAgentAssignments_Table.id,
            slot: ReviewAgentAssignments_Table.slot,
            startPosition: ReviewAgentAssignments_Table.startPosition,
            endPosition: ReviewAgentAssignments_Table.endPosition,
        })
        .from(ReviewAgentAssignments_Table)
        .where(eq(ReviewAgentAssignments_Table.reviewSessionId, reviewSessionId))
        .orderBy(asc(ReviewAgentAssignments_Table.slot));
    return rows;
}

async function ownerReview(tx: Transaction, reviewSessionId: string, userId: string) {
    const [session] = await tx
        .select()
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.id, reviewSessionId), eq(ReviewSessions_Table.userId, userId)))
        .limit(1);
    if (!session) throw new McpHttpError(404, 'REVIEW_NOT_FOUND', 'Review not found');
    return session;
}

async function validateAssignmentScope(tx: Transaction, reviewSessionId: string, agentAssignmentId?: string) {
    const assignments = await tx
        .select({
            id: ReviewAgentAssignments_Table.id,
            slot: ReviewAgentAssignments_Table.slot,
            startPosition: ReviewAgentAssignments_Table.startPosition,
            endPosition: ReviewAgentAssignments_Table.endPosition,
            nextPosition: ReviewAgentAssignments_Table.nextPosition,
        })
        .from(ReviewAgentAssignments_Table)
        .where(eq(ReviewAgentAssignments_Table.reviewSessionId, reviewSessionId))
        .orderBy(asc(ReviewAgentAssignments_Table.slot));
    if (assignments.length && !agentAssignmentId)
        throw new McpHttpError(400, 'ASSIGNMENT_REQUIRED', 'agentAssignmentId is required for distributed reviews');
    if (!assignments.length && agentAssignmentId)
        throw new McpHttpError(400, 'ASSIGNMENT_NOT_APPLICABLE', 'Sequential reviews do not have agent assignments');
    const assignment = assignments.find((row) => row.id === agentAssignmentId);
    if (agentAssignmentId && !assignment)
        throw new McpHttpError(404, 'ASSIGNMENT_NOT_FOUND', 'Assignment not found in this review');
    return assignment ?? null;
}

/** Owner-only read for downstream F/G. Never creates or reissues a check. */
export async function getPendingAssignmentChecks(reviewSessionId: string, userId: string, agentAssignmentId?: string) {
    return db.transaction(
        async (tx) => {
            await ownerReview(tx, reviewSessionId, userId);
            const assignment = await validateAssignmentScope(tx, reviewSessionId, agentAssignmentId);
            const deliveries = await tx
                .select({ requestId: SignalDeliveries_Table.id })
                .from(SignalDeliveries_Table)
                .where(
                    and(
                        eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId),
                        assignment
                            ? eq(SignalDeliveries_Table.agentAssignmentId, assignment.id)
                            : sql`${SignalDeliveries_Table.agentAssignmentId} IS NULL`,
                        eq(SignalDeliveries_Table.isReported, false),
                    ),
                )
                .orderBy(asc(SignalDeliveries_Table.createdAt), asc(SignalDeliveries_Table.id));
            if (!deliveries.length) return [];
            // One check query across all pending deliveries; no per-delivery N+1.
            const checks = await tx
                .select({
                    ...projection,
                    requestId: ReviewChecks_Table.signalDeliveryId,
                    position: ReviewSessionSignals_Table.position,
                    signalRevisionId: ReviewChecks_Table.signalRevisionId,
                    revisionNumber: SignalRevisions_Table.revisionNumber,
                    revisionPublishedAt: SignalRevisions_Table.publishedAt,
                    revisionContent: SignalRevisions_Table.content,
                })
                .from(ReviewChecks_Table)
                .innerJoin(Signals_Table, eq(ReviewChecks_Table.signalId, Signals_Table.id))
                .leftJoin(SignalRevisions_Table, eq(ReviewChecks_Table.signalRevisionId, SignalRevisions_Table.id))
                .leftJoin(
                    ReviewSessionSignals_Table,
                    and(
                        eq(ReviewSessionSignals_Table.reviewSessionId, reviewSessionId),
                        eq(ReviewSessionSignals_Table.signalId, ReviewChecks_Table.signalId),
                    ),
                )
                .where(
                    and(
                        inArray(
                            ReviewChecks_Table.signalDeliveryId,
                            deliveries.map(({ requestId }) => requestId),
                        ),
                        eq(ReviewChecks_Table.checkStatus, 'served'),
                    ),
                )
                .orderBy(
                    asc(ReviewChecks_Table.signalDeliveryId),
                    asc(ReviewSessionSignals_Table.position),
                    asc(ReviewChecks_Table.servedAt),
                    asc(ReviewChecks_Table.signalId),
                );
            const pending = new Map(
                deliveries.map(({ requestId }) => [
                    requestId,
                    { requestId, signals: [] as ReturnType<typeof projectIssuedSignalRevision>[] },
                ]),
            );
            for (const row of checks) {
                const {
                    requestId,
                    position: _position,
                    signalRevisionId,
                    revisionNumber,
                    revisionPublishedAt,
                    revisionContent,
                    ..._live
                } = row;
                const group = pending.get(requestId);
                if (group)
                    group.signals.push(
                        projectIssuedSignalRevision({
                            signalRevisionId,
                            revisionNumber,
                            revisionPublishedAt,
                            revisionContent,
                        }),
                    );
            }
            // Preserve an outstanding delivery even if all its checks were
            // handled but mandatory project-context disclosure remains absent.
            return deliveries.map(({ requestId }) => pending.get(requestId)!);
        },
        { isolationLevel: 'repeatable read' },
    );
}

/**
 * Read-only counters derived from canonical delivery/check rows, not from
 * mutable duplicated status fields. Only metadata; never IDs of signals
 * or request IDs. Empty assignments means sequential mode.
 */
export async function getReviewAssignmentProgress(reviewSessionId: string, userId: string) {
    return db.transaction(
        async (tx) => {
            const session = await ownerReview(tx, reviewSessionId, userId);
            const assignments = await tx
                .select()
                .from(ReviewAgentAssignments_Table)
                .where(eq(ReviewAgentAssignments_Table.reviewSessionId, reviewSessionId))
                .orderBy(asc(ReviewAgentAssignments_Table.slot));
            const checkCounts = await tx
                .select({
                    agentAssignmentId: SignalDeliveries_Table.agentAssignmentId,
                    status: ReviewChecks_Table.checkStatus,
                    count: sql<number>`count(*)::int`,
                })
                .from(ReviewChecks_Table)
                .innerJoin(SignalDeliveries_Table, eq(ReviewChecks_Table.signalDeliveryId, SignalDeliveries_Table.id))
                .where(eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId))
                .groupBy(SignalDeliveries_Table.agentAssignmentId, ReviewChecks_Table.checkStatus);
            const outstanding = await tx
                .select({
                    agentAssignmentId: SignalDeliveries_Table.agentAssignmentId,
                    count: sql<number>`count(*)::int`,
                })
                .from(SignalDeliveries_Table)
                .where(
                    and(
                        eq(SignalDeliveries_Table.reviewSessionId, reviewSessionId),
                        eq(SignalDeliveries_Table.isReported, false),
                    ),
                )
                .groupBy(SignalDeliveries_Table.agentAssignmentId);
            const count = (key: string | null, status?: string) =>
                checkCounts
                    .filter((row) => row.agentAssignmentId === key && (!status || row.status === status))
                    .reduce((sum, row) => sum + row.count, 0);
            const outstandingCount = (key: string | null) =>
                outstanding.find((row) => row.agentAssignmentId === key)?.count ?? 0;
            const issued = checkCounts.reduce((sum, row) => sum + row.count, 0);
            const pending = checkCounts
                .filter((row) => row.status === 'served')
                .reduce((sum, row) => sum + row.count, 0);
            const reported = issued - pending;
            // All check outcomes may be recorded while mandatory project-context
            // disclosure is still missing; that is an incomplete delivery.
            const pendingDeliveries = outstanding.reduce((sum, row) => sum + row.count, 0);
            const items = assignments.map((assignment) => {
                const assignedSignals = assignment.endPosition - assignment.startPosition;
                const assignmentIssued = count(assignment.id);
                const assignmentPending = count(assignment.id, 'served');
                const assignmentReported = assignmentIssued - assignmentPending;
                const hasOutstandingDelivery = outstandingCount(assignment.id) > 0;
                const completed = assignmentIssued === assignedSignals && !hasOutstandingDelivery;
                return {
                    agentAssignmentId: assignment.id,
                    slot: assignment.slot,
                    status: (completed ? 'completed' : assignmentIssued ? 'in_progress' : 'not_started') as
                        'completed' | 'in_progress' | 'not_started',
                    assignedSignals,
                    issued: assignmentIssued,
                    reported: assignmentReported,
                    pending: assignmentPending,
                    pendingDeliveries: outstandingCount(assignment.id),
                    notIssued: assignedSignals - assignmentIssued,
                    canIssueNext:
                        session.status === 'open' &&
                        assignment.nextPosition < assignment.endPosition &&
                        !hasOutstandingDelivery,
                };
            });
            // The session can only finish when every assignment is complete.
            return {
                reviewSessionId: session.id,
                status: session.status,
                batchSize: session.batchSize,
                total: session.selectionCount,
                issued,
                reported,
                pending,
                pendingDeliveries,
                notIssued: session.selectionCount - issued,
                assignments: items,
            };
        },
        { isolationLevel: 'repeatable read' },
    );
}

export async function getCurrentReviewAssignmentProgress(userId: string) {
    const [session] = await db
        .select({ id: ReviewSessions_Table.id })
        .from(ReviewSessions_Table)
        .where(and(eq(ReviewSessions_Table.userId, userId), eq(ReviewSessions_Table.status, 'open')))
        .orderBy(asc(ReviewSessions_Table.createdAt))
        .limit(1);
    return { review: session ? await getReviewAssignmentProgress(session.id, userId) : null };
}
