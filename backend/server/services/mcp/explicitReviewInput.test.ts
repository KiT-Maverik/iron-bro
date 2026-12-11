import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { StartReview_Input_Schema, McpSignalQuery_Schema } from '@iron-bro/contracts/mcp';

const [a, b] = [randomUUID(), randomUUID()];
const key = randomUUID();

test('start_review accepts one or multiple explicit UUIDs; retired scalar is rejected', () => {
    assert.equal(StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalIds: [a] }).success, true);
    assert.equal(StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalIds: [a, b, a] }).success, true);
    assert.equal(StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalId: a }).success, false);
    assert.equal(
        StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalIds: [a], batchSize: 10 }).success,
        true,
    );
    assert.equal(
        McpSignalQuery_Schema.safeParse({ signalIds: [a] }).success,
        false,
        'other query contracts remain unchanged',
    );
});

test('explicit signalIds accepts 100 inputs and rejects 101 even before deduplication', () => {
    const signalIds = Array.from({ length: 100 }, () => randomUUID());
    assert.equal(StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalIds }).success, true);
    assert.equal(
        StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalIds: [...signalIds, signalIds[0]] }).success,
        false,
    );
});

test('start_review rejects invalid or conflicting list selections at the MCP boundary', () => {
    for (const signalIds of [[], null, a, ['not-a-uuid'], [a, null], Array.from({ length: 101 }, () => a)]) {
        assert.equal(StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalIds }).success, false);
    }
    assert.equal(
        StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalId: a, signalIds: [b] }).success,
        false,
    );
    assert.equal(
        StartReview_Input_Schema.safeParse({
            idempotencyKey: key,
            signalIds: [a],
            sampling: { mode: 'random' },
        }).success,
        false,
    );
    assert.equal(
        StartReview_Input_Schema.safeParse({ idempotencyKey: key, signalIds: [a], batchSize: 1 }).success,
        false,
    );
});
