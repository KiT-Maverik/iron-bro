import assert from 'node:assert/strict';
import { test } from 'node:test';
import { retryConsistentSelection } from './selectionSnapshot.js';

function wrappedUniqueError(constraint: string): Error {
    const underlying = Object.assign(new Error('Postgres unique constraint violation'), {
        code: '23505',
        constraint,
    });
    return Object.assign(new Error('Drizzle failed query'), { cause: underlying });
}

for (const constraint of [
    'signal_delivery_owner_keys_user_key_uq',
    'signal_delivery_owner_keys_pending_free_uq',
    'signal_deliveries_session_idempotency_uq',
] as const) {
    test(`new delivery uniqueness constraint ${constraint} replays with a fresh transaction`, async () => {
        let attempts = 0;
        const result = await retryConsistentSelection(async () => {
            attempts++;
            if (attempts <= 2) throw wrappedUniqueError(constraint);
            return 'recovered';
        });
        assert.equal(result, 'recovered');
        assert.equal(attempts, 3);
    });
}

test('unrelated uniqueness failures are never retried', async () => {
    const failure = wrappedUniqueError('unrelated_unique_constraint');
    let attempts = 0;
    await assert.rejects(
        retryConsistentSelection(async () => {
            attempts++;
            throw failure;
        }),
        (error: unknown) => error === failure,
    );
    assert.equal(attempts, 1);
});

test('delivery retries stop after a bounded number of conflicts', async () => {
    const failure = wrappedUniqueError('signal_delivery_owner_keys_user_key_uq');
    let attempts = 0;
    await assert.rejects(
        retryConsistentSelection(async () => {
            attempts++;
            throw failure;
        }),
        (error: unknown) => error === failure,
    );
    assert.equal(attempts, 5);
});
