/**
 * Keep COUNT, candidate selection and the returned page on one MVCC snapshot.
 * Issuance also writes deliveries/statistics; PostgreSQL may abort a concurrent
 * REPEATABLE READ writer with 40001. Retrying the WHOLE transaction is safe:
 * every mutation rolls back, while the idempotency receipt is checked again.
 *
 * A same-key replay (or two distinct pending Free keys) can additionally raise
 * the known delivery unique constraints when the first transaction committed
 * after the second transaction acquired its initial snapshot. Retry those two
 * exact constraints only; all other unique errors must reach the caller.
 */
const retryableDeliveryConstraints = new Set([
    'signal_deliveries_user_idempotency_uq',
    'signal_deliveries_user_pending_free_uq',
    'logical_reviews_creation_key_uq',
    'logical_reviews_one_open_frozen_uq',
]);

function retryable(error: unknown): boolean {
    let current: unknown = error;
    for (let depth = 0; depth < 4 && current && typeof current === 'object'; depth++) {
        const fields = current as { code?: unknown; constraint?: unknown; cause?: unknown };
        if (fields.code === '40001' || fields.code === '40P01') return true;
        if (fields.code === '23505' && typeof fields.constraint === 'string') {
            return retryableDeliveryConstraints.has(fields.constraint);
        }
        current = fields.cause;
    }
    return false;
}

export async function retryConsistentSelection<T>(operation: () => Promise<T>): Promise<T> {
    const maxAttempts = 5;
    for (let attempt = 1; ; attempt++) {
        try {
            return await operation();
        } catch (error) {
            if (attempt >= maxAttempts || !retryable(error)) throw error;
        }
    }
}
