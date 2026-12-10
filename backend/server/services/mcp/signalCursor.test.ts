import assert from 'node:assert/strict';
import { test } from 'node:test';

import { McpSignalQuery_Schema } from '@iron-bro/contracts/mcp';
import { McpHttpError } from './mcp.errors.js';
import { createSignalPage, makeSignalCursor, readSignalCursor, signalFilterHash } from './signalCursor.js';

const position = (index: number) => ({
    category: 'ARC' as const,
    index,
    id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
});

const filters = McpSignalQuery_Schema.parse({
    category: 'ARC',
    area: 'backend',
    size: 10,
    architectureStyles: ['microservices', 'serverless'],
    projectContext: { languages: ['typescript', 'javascript'], frameworks: ['react'] },
});

test('active catalog search query requires bounded cursor and rejects retired exclusions', () => {
    assert.equal(
        McpSignalQuery_Schema.safeParse({ ...filters, exclude: ['00000000-0000-4000-8000-000000000001'] }).success,
        false,
    );
    assert.equal(McpSignalQuery_Schema.safeParse({ ...filters, cursor: '' }).success, false);
    assert.equal(McpSignalQuery_Schema.safeParse({ ...filters, cursor: 'x'.repeat(513) }).success, false);
    assert.equal(McpSignalQuery_Schema.safeParse({ ...filters, size: 11 }).success, false);
});

test('cursor round-trips, preserves stable ID ordering, and allows a different page size', () => {
    const cursor = makeSignalCursor(filters, position(2));
    assert.ok(cursor.length < 512);
    assert.deepEqual(readSignalCursor({ ...filters, cursor }), position(2));
    assert.deepEqual(readSignalCursor({ ...filters, size: 50, cursor }), position(2));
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
    const first = createSignalPage(filters, Array.from({ length: 11 }, (_, index) => position(index + 1)), 12);
    assert.deepEqual(first.signals.map((s) => s.id), Array.from({ length: 10 }, (_, index) => position(index + 1).id));
    assert.deepEqual(
        { ...first.pagination, nextCursor: Boolean(first.pagination.nextCursor) },
        { totalMatches: 12, hasMore: true, nextCursor: true },
    );
    assert.deepEqual(readSignalCursor({ ...filters, cursor: first.pagination.nextCursor! }), position(10));

    const final = createSignalPage({ ...filters, cursor: first.pagination.nextCursor! }, [position(11), position(12)], 12);
    assert.deepEqual(final.signals.map((s) => s.id), [position(11).id, position(12).id]);
    assert.deepEqual(final.pagination, { totalMatches: 12, hasMore: false, nextCursor: null });

    const empty = createSignalPage(filters, [], 0);
    assert.deepEqual(empty.pagination, { totalMatches: 0, hasMore: false, nextCursor: null });
});

test('exact-signal cursors are bound to the selected signal UUID', () => {
    const firstId = '00000000-0000-4000-8000-000000000101';
    const secondId = '00000000-0000-4000-8000-000000000102';
    const exact = McpSignalQuery_Schema.parse({
        signalId: firstId,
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
    const request = McpSignalQuery_Schema.parse({
        setId: '00000000-0000-4000-8000-000000000044',
        size: 10,
    });
    const cursor = makeSignalCursor(request, position(1));
    assert.deepEqual(readSignalCursor({ ...request, cursor }), position(1));
    assert.throws(
        () => readSignalCursor({ ...request, setId: '00000000-0000-4000-8000-000000000045', cursor }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_CURSOR',
    );
});

test('Owner policy cursor binds policy identity and monotonic revision, not page size', () => {
    const oldPolicy = { ...filters, thresholdPolicyFingerprint: 'owner-a:1' };
    const cursor = makeSignalCursor(oldPolicy, position(2));
    assert.deepEqual(readSignalCursor({ ...oldPolicy, size: 50, cursor }), position(2));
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
