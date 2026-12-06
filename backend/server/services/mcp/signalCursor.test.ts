import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
    GetSignals_Input_Schema,
    GetSignals_Output_Schema,
    GetSignalsPremium_Input_Schema,
    GetSignalsPremium_Output_Schema,
} from '@iron-bro/contracts/testing/legacy';
import { McpHttpError } from './mcp.errors.js';
import { createSignalPage, makeSignalCursor, readSignalCursor, signalFilterHash } from './signalCursor.js';

const position = (index: number) => ({
    category: 'ARC' as const,
    index,
    id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
});

const filters = GetSignals_Input_Schema.parse({
    idempotencyKey: '11111111-1111-4111-8111-111111111111',
    category: 'ARC',
    area: 'backend',
    size: 2,
    architectureStyles: ['microservices', 'serverless'],
    projectContext: { languages: ['typescript', 'javascript'], frameworks: ['react'] },
});

test('free and premium inputs share a bounded cursor, and exclude is not accepted', () => {
    assert.deepEqual(GetSignalsPremium_Input_Schema.parse({ ...filters }), filters);
    assert.equal(
        GetSignals_Input_Schema.safeParse({ ...filters, exclude: ['00000000-0000-4000-8000-000000000001'] }).success,
        false,
    );
    assert.equal(GetSignalsPremium_Input_Schema.safeParse({ ...filters, cursor: '' }).success, false);
    assert.equal(GetSignals_Input_Schema.safeParse({ ...filters, cursor: 'x'.repeat(513) }).success, false);
    assert.equal(GetSignals_Input_Schema.safeParse({ ...filters, size: 11 }).success, false);
});

test('cursor round-trips, preserves stable ID ordering, and allows a different page size', () => {
    const cursor = makeSignalCursor(filters, position(2));
    assert.ok(cursor.length < 512);
    assert.deepEqual(readSignalCursor({ ...filters, cursor }), position(2));
    assert.deepEqual(readSignalCursor({ ...filters, size: 10, cursor }), position(2));
    assert.deepEqual(readSignalCursor(filters), null);
});

test('equivalent filter order and withheld/unknown facets do not invalidate cursor', () => {
    const cursor = makeSignalCursor(filters, position(2));
    const reordered = {
        ...filters,
        architectureStyles: ['serverless', 'microservices'],
        projectContext: {
            frameworks: ['react'],
            languages: ['javascript', 'typescript'],
            tools: 'withheld' as const,
        },
        cursor,
    };
    assert.equal(signalFilterHash(reordered), signalFilterHash(filters));
    assert.deepEqual(readSignalCursor(reordered), position(2));
});

test('cursor rejects changed category, setId, tech filter, malformed token and unknown version', () => {
    const cursor = makeSignalCursor(filters, position(2));
    const invalid = [
        { ...filters, category: 'SEC' as const, cursor },
        { ...filters, area: 'mcp' as const, cursor },
        { ...filters, setId: '00000000-0000-4000-8000-000000000045', cursor },
        { ...filters, projectContext: { frameworks: ['angular'] }, cursor },
        { ...filters, architectureStyles: ['monolith'], cursor },
        { ...filters, cursor: '!invalid!' },
        {
            ...filters,
            cursor: Buffer.from(
                JSON.stringify({ v: 1, after: position(2), filterHash: signalFilterHash(filters) }),
            ).toString('base64url'),
        },
    ];
    for (const input of invalid) {
        assert.throws(
            () => readSignalCursor(input),
            (error: unknown) =>
                error instanceof McpHttpError && error.status === 400 && error.code === 'INVALID_CURSOR',
        );
    }
});

test('paginates with size+1, returns exact matching count, and ends on final page', () => {
    const first = createSignalPage(filters, [position(1), position(2), position(3)], 7);
    assert.deepEqual(
        first.signals.map((s) => s.id),
        [position(1).id, position(2).id],
    );
    assert.deepEqual(
        { ...first.pagination, nextCursor: Boolean(first.pagination.nextCursor) },
        {
            totalMatches: 7,
            hasMore: true,
            nextCursor: true,
        },
    );
    assert.deepEqual(readSignalCursor({ ...filters, cursor: first.pagination.nextCursor! }), position(2));

    const final = createSignalPage({ ...filters, cursor: first.pagination.nextCursor! }, [position(3)], 7);
    assert.deepEqual(
        final.signals.map((s) => s.id),
        [position(3).id],
    );
    assert.deepEqual(final.pagination, { totalMatches: 7, hasMore: false, nextCursor: null });

    const empty = createSignalPage(filters, [], 0);
    assert.deepEqual(empty.pagination, { totalMatches: 0, hasMore: false, nextCursor: null });
});

test('both tool output contracts require metadata and reject inconsistent types', () => {
    const schema = GetSignals_Output_Schema.shape.pagination;
    const premiumSchema = GetSignalsPremium_Output_Schema.shape.pagination;
    const page = { totalMatches: 27, hasMore: true, nextCursor: 'opaque-token' };
    assert.deepEqual(schema.parse(page), page);
    assert.deepEqual(premiumSchema.parse(page), page);
    assert.equal(schema.safeParse({ totalMatches: -1, hasMore: true, nextCursor: null }).success, false);
    assert.equal(premiumSchema.safeParse({ totalMatches: 27, hasMore: 'yes', nextCursor: null }).success, false);
});

test('exact-signal cursors are tied to signalId without changing legacy general-query hashes', () => {
    const firstId = '00000000-0000-4000-8000-000000000101';
    const secondId = '00000000-0000-4000-8000-000000000102';
    const exact = GetSignals_Input_Schema.parse({
        signalId: firstId,
        idempotencyKey: '11111111-1111-4111-8111-111111111111',
    });
    assert.notEqual(signalFilterHash(exact), signalFilterHash({ ...exact, signalId: secondId }));
    const cursor = makeSignalCursor(exact, position(1));
    assert.deepEqual(readSignalCursor({ ...exact, cursor }), position(1));
    assert.throws(
        () => readSignalCursor({ ...exact, signalId: secondId, cursor }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_CURSOR',
    );
});

test('set-only cursors can be paginated and cannot switch sets', () => {
    const request = GetSignals_Input_Schema.parse({
        setId: '00000000-0000-4000-8000-000000000044',
        size: 2,
        idempotencyKey: '11111111-1111-4111-8111-111111111111',
    });
    const cursor = makeSignalCursor(request, position(1));
    assert.deepEqual(readSignalCursor({ ...request, cursor }), position(1));
    assert.throws(
        () => readSignalCursor({ ...request, setId: '00000000-0000-4000-8000-000000000045', cursor }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_CURSOR',
    );
});

test('Premium cursor binds owner policy identity and monotonic revision, not page size', () => {
    const oldPolicy = { ...filters, thresholdPolicyFingerprint: 'owner-a:1' };
    const cursor = makeSignalCursor(oldPolicy, position(2));
    assert.deepEqual(readSignalCursor({ ...oldPolicy, size: 10, cursor }), position(2));
    for (const thresholdPolicyFingerprint of ['owner-a:0', 'owner-a:2', 'owner-b:1']) {
        assert.throws(
            () => readSignalCursor({ ...filters, thresholdPolicyFingerprint, cursor }),
            (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_CURSOR',
        );
    }
    const freeCursor = makeSignalCursor(filters, position(2));
    assert.throws(
        () => readSignalCursor({ ...oldPolicy, cursor: freeCursor }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_CURSOR',
    );
});
