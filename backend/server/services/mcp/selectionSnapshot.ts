import { db } from '../../lib/postgres.js';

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
    'signal_delivery_owner_keys_user_key_uq',
    'signal_delivery_owner_keys_pending_free_uq',
    'signal_deliveries_session_idempotency_uq',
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

/**
 * Retry the ENTIRE report transaction when PostgreSQL aborts a concurrent
 * writer. Every failed attempt has rolled back, so the next attempt rechecks
 * report state, ownership, first-write-wins and withholding consent with a
 * fresh MVCC snapshot. Never retry business errors or partial statements.
 *
 * Ten parallel assignments can all contend for the same aggregate buckets:
 * bounded jitter/backoff prevents a synchronized retry storm.
 */
export async function retrySerializableReport<T>(operation: () => Promise<T>): Promise<T> {
    const maxAttempts = 12;
    for (let attempt = 0; ; attempt++) {
        try {
            return await operation();
        } catch (error) {
            let current: unknown = error;
            let transient = false;
            for (let depth = 0; depth < 6 && current && typeof current === 'object'; depth++) {
                const fields = current as { code?: unknown; cause?: unknown };
                if (fields.code === '40001' || fields.code === '40P01') {
                    transient = true;
                    break;
                }
                current = fields.cause;
            }
            if (!transient && process.env.CI === 'true') {
                // Diagnostic metadata ONLY: do not print SQL text, parameters,
                // error messages, account identifiers or DB connection details.
                const chain: Array<{ name: string | null; code: string | null }> = [];
                let item: unknown = error;
                for (let depth = 0; depth < 12 && item && typeof item === 'object'; depth++) {
                    const fields = item as { name?: unknown; code?: unknown; cause?: unknown };
                    chain.push({
                        name: typeof fields.name === 'string' ? fields.name : null,
                        code: typeof fields.code === 'string' && /^[A-Z0-9]{5}$/.test(fields.code) ? fields.code : null,
                    });
                    item = fields.cause;
                }
                console.warn('Report transient classification (safe error codes only):', JSON.stringify(chain));
            }
            if (!transient || attempt + 1 >= maxAttempts) throw error;
            const backoff = Math.min(240, 8 * 2 ** Math.min(attempt, 5));
            await new Promise<void>((resolve) => setTimeout(resolve, backoff + Math.floor(Math.random() * 12)));
        }
    }
}

/** Keep a report's complete canonical writes and all retries in ONE atomic DB transaction per attempt. */
export function retryReportTransaction<T>(
    operation: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>,
): Promise<T> {
    return retrySerializableReport(() => db.transaction(operation, { isolationLevel: 'read committed' }));
}
