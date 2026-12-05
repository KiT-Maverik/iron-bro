import { and, asc, eq } from 'drizzle-orm';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { ReviewLifecycleIntents_Table } from '@iron-bro/db/restricted';
import type { db } from '../../lib/postgres.js';
import { McpHttpError } from './mcp.errors.js';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Kind = 'ordinary-withheld' | 'early-close';
export type WarningDecision = 'warn' | 'accept' | 'replay-warning' | 'replay-accepted';
export const fingerprint = (input: unknown): string => createHash('sha256').update(JSON.stringify(input)).digest('hex');

/**
 * The calling transaction MUST hold the owner row and review/delivery locks
 * before entering this function. This operation never persists private input:
 * only content hashes, scoped delivery/review references and safe counters.
 *
 * First DISTINCT request warns; next DISTINCT request with same pending scope
 * accepts. Repeating the first idempotency key always replays its warning.
 */
export async function decideLifecycleWarning(
    tx: Tx,
    input: {
        userId: string;
        idempotencyKey: string;
        kind: Kind;
        reviewSessionId?: string | null;
        signalDeliveryId?: string | null;
        payloadFingerprint: string;
        scopeFingerprint: string;
        affectedCount: number;
        /** Validated server-generated safe paths only; no withheld values. */
        scopePaths?: string[];
    },
): Promise<WarningDecision> {
    const idempotencyKey = z.uuid().parse(input.idempotencyKey).toLowerCase();
    const [priorKey] = await tx
        .select()
        .from(ReviewLifecycleIntents_Table)
        .where(
            and(
                eq(ReviewLifecycleIntents_Table.userId, input.userId),
                eq(ReviewLifecycleIntents_Table.idempotencyKey, idempotencyKey),
            ),
        )
        .limit(1);
    if (priorKey) {
        if (
            priorKey.kind !== input.kind ||
            priorKey.payloadFingerprint !== input.payloadFingerprint ||
            priorKey.scopeFingerprint !== input.scopeFingerprint ||
            priorKey.reviewSessionId !== (input.reviewSessionId ?? null) ||
            priorKey.signalDeliveryId !== (input.signalDeliveryId ?? null)
        ) {
            throw new McpHttpError(409, 'IDEMPOTENCY_KEY_REUSED', 'The request key belongs to a different intent');
        }
        return priorKey.state === 'warned' ? 'replay-warning' : 'replay-accepted';
    }

    const target =
        input.kind === 'ordinary-withheld'
            ? eq(ReviewLifecycleIntents_Table.signalDeliveryId, input.signalDeliveryId!)
            : eq(ReviewLifecycleIntents_Table.reviewSessionId, input.reviewSessionId!);
    const [warned] = await tx
        .select()
        .from(ReviewLifecycleIntents_Table)
        .where(
            and(
                eq(ReviewLifecycleIntents_Table.userId, input.userId),
                eq(ReviewLifecycleIntents_Table.kind, input.kind),
                target,
                eq(ReviewLifecycleIntents_Table.scopeFingerprint, input.scopeFingerprint),
                eq(ReviewLifecycleIntents_Table.state, 'warned'),
            ),
        )
        .orderBy(asc(ReviewLifecycleIntents_Table.createdAt))
        .for('update')
        .limit(1);
    const now = new Date();
    // Preserve original warning forever: its transport retry must replay the
    // WARNING even if a distinct later intent was accepted.
    await tx.insert(ReviewLifecycleIntents_Table).values({
        userId: input.userId,
        reviewSessionId: input.reviewSessionId ?? null,
        signalDeliveryId: input.signalDeliveryId ?? null,
        idempotencyKey,
        kind: input.kind,
        payloadFingerprint: input.payloadFingerprint,
        scopeFingerprint: input.scopeFingerprint,
        affectedCount: input.affectedCount,
        scopePaths: input.scopePaths ?? [],
        state: warned ? 'accepted' : 'warned',
        acceptedAt: warned ? now : null,
    });
    return warned ? 'accept' : 'warn';
}
