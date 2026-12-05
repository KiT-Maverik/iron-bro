import assert from 'node:assert/strict';
import { test } from 'node:test';
import { McpHttpError } from './mcp.errors.js';
import { MAX_PARALLEL_AGENTS, parseParallelAgents, partitionReviewAssignments } from './reviewAssignments.service.js';

const code = (expected: string) => (error: unknown) => error instanceof McpHttpError && error.code === expected;

test('parallelAgents is work handles, not delivery batch size', () => {
    assert.equal(parseParallelAgents(undefined), 1);
    assert.equal(parseParallelAgents(1), 1);
    assert.equal(parseParallelAgents(10), 10);
    assert.equal(parseParallelAgents(MAX_PARALLEL_AGENTS), MAX_PARALLEL_AGENTS);
    for (const bad of [null, '2', 0, -1, 1.5, 65, Infinity, NaN]) {
        assert.throws(() => parseParallelAgents(bad), code('INVALID_PARALLEL_AGENTS'));
    }
});

test('partition covers 192/3, 101/10, 100/10 without gaps or overlaps', () => {
    for (const [total, count] of [
        [192, 3],
        [101, 10],
        [100, 10],
        [64, 10],
        [20000, 64],
    ]) {
        const parts = partitionReviewAssignments(total!, count!);
        assert.equal(parts.length, count);
        assert.equal(parts[0]?.startPosition, 0);
        assert.equal(parts.at(-1)?.endPosition, total);
        let pos = 0;
        for (const [index, part] of parts.entries()) {
            assert.equal(part.slot, index + 1);
            assert.equal(part.startPosition, pos);
            assert.equal(part.nextPosition, pos);
            assert.ok(part.endPosition > part.startPosition);
            pos = part.endPosition;
        }
        assert.equal(pos, total);
        assert.ok(
            Math.max(...parts.map((p) => p.endPosition - p.startPosition)) -
                Math.min(...parts.map((p) => p.endPosition - p.startPosition)) <=
                1,
        );
    }
    assert.deepEqual(
        partitionReviewAssignments(192, 3).map((part) => part.endPosition - part.startPosition),
        [64, 64, 64],
    );
    assert.deepEqual(
        partitionReviewAssignments(101, 10).map((part) => part.endPosition - part.startPosition),
        [11, 10, 10, 10, 10, 10, 10, 10, 10, 10],
    );
});

test('invalid or oversubscribed partitions fail rather than clamp', () => {
    for (const n of [0, -1, 1, 20001, NaN, Infinity])
        assert.throws(() => partitionReviewAssignments(n, 2), code('INVALID_SELECTION'));
    for (const agents of [0, 1, 65, 1.5])
        assert.throws(() => partitionReviewAssignments(64, agents), code('INVALID_PARALLEL_AGENTS'));
    assert.throws(() => partitionReviewAssignments(1, 2), code('ASSIGNMENT_OVERSUBSCRIBED'));
    assert.throws(() => partitionReviewAssignments(9, 10), code('ASSIGNMENT_OVERSUBSCRIBED'));
});
