import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
    GetSignals_Input_Schema,
    GetSignals_Output_Schema,
    GetSignalsPremium_Input_Schema,
    GetSignalsPremium_Output_Schema,
} from '@iron-bro/contracts/mcp';
import { McpHttpError } from './mcp.errors.js';
import { createSignalPage, makeSignalCursor, readSignalCursor, signalFilterHash } from './signalCursor.js';

const filters = GetSignals_Input_Schema.parse({
    category: 'architecture',
    area: 'backend',
    size: 2,
    architectureStyles: ['microservices', 'serverless'],
    projectContext: { languages: ['typescript', 'javascript'], frameworks: ['react'] },
});

test('free and premium inputs share a bounded cursor, and exclude is not accepted', () => {
    assert.deepEqual(GetSignalsPremium_Input_Schema.parse({ ...filters }), filters);
    assert.equal(GetSignals_Input_Schema.safeParse({ ...filters, exclude: ['AR-001'] }).success, false);
    assert.equal(GetSignalsPremium_Input_Schema.safeParse({ ...filters, cursor: '' }).success, false);
    assert.equal(GetSignals_Input_Schema.safeParse({ ...filters, cursor: 'x'.repeat(513) }).success, false);
    assert.equal(GetSignals_Input_Schema.safeParse({ ...filters, size: 11 }).success, false);
});

test('cursor round-trips, preserves stable ID ordering, and allows a different page size', () => {
    const cursor = makeSignalCursor(filters, 'AR-002');
    assert.ok(cursor.length < 512);
    assert.equal(readSignalCursor({ ...filters, cursor }), 'AR-002');
    assert.equal(readSignalCursor({ ...filters, size: 10, cursor }), 'AR-002');
    assert.equal(readSignalCursor(filters), null);
});

test('equivalent filter order and withheld/unknown facets do not invalidate cursor', () => {
    const cursor = makeSignalCursor(filters, 'AR-002');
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
    assert.equal(readSignalCursor(reordered), 'AR-002');
});

test('cursor rejects changed category, setId, tech filter, malformed token and unknown version', () => {
    const cursor = makeSignalCursor(filters, 'AR-002');
    const invalid = [
        { ...filters, category: 'security' as const, cursor },
        { ...filters, area: 'mcp' as const, cursor },
        { ...filters, setId: 'other-set', cursor },
        { ...filters, projectContext: { frameworks: ['angular'] }, cursor },
        { ...filters, architectureStyles: ['monolith'], cursor },
        { ...filters, cursor: '!invalid!' },
        {
            ...filters,
            cursor: Buffer.from(
                JSON.stringify({ v: 2, after: 'AR-002', filterHash: signalFilterHash(filters) }),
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
    const first = createSignalPage(filters, [{ id: 'AR-001' }, { id: 'AR-002' }, { id: 'AR-003' }], 7);
    assert.deepEqual(
        first.signals.map((s) => s.id),
        ['AR-001', 'AR-002'],
    );
    assert.deepEqual(
        { ...first.pagination, nextCursor: Boolean(first.pagination.nextCursor) },
        {
            totalMatches: 7,
            hasMore: true,
            nextCursor: true,
        },
    );
    assert.equal(readSignalCursor({ ...filters, cursor: first.pagination.nextCursor! }), 'AR-002');

    const final = createSignalPage({ ...filters, cursor: first.pagination.nextCursor! }, [{ id: 'AR-003' }], 7);
    assert.deepEqual(
        final.signals.map((s) => s.id),
        ['AR-003'],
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

test('set-only cursors can be paginated and cannot switch sets', () => {
    const request = GetSignals_Input_Schema.parse({ setId: 'clean-code', size: 2 });
    const cursor = makeSignalCursor(request, 'CI-001');
    assert.equal(readSignalCursor({ ...request, cursor }), 'CI-001');
    assert.throws(
        () => readSignalCursor({ ...request, setId: 'design-patterns', cursor }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_CURSOR',
    );
});

test('profile revision binds a cursor even when resolved filters do not change', () => {
    const one = { ...filters, profileFingerprint: 'profile-id:1' };
    const two = { ...filters, profileFingerprint: 'profile-id:2' };
    const cursor = makeSignalCursor(one, 'AR-002');
    assert.equal(readSignalCursor({ ...one, cursor }), 'AR-002');
    assert.throws(() => readSignalCursor({ ...two, cursor }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'INVALID_CURSOR');
});
