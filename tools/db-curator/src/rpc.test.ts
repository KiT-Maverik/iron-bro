import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatToolResponse, MAX_MCP_PAGE_RESPONSE_BYTES } from './rpc.js';

test('page budget covers the complete wire envelope including formatted JSON', () => {
    const closeToLimit = { entities: [{ id: 'sample', description: 'x'.repeat(MAX_MCP_PAGE_RESPONSE_BYTES - 2000) }] };
    const wire = formatToolResponse('request-id', closeToLimit, MAX_MCP_PAGE_RESPONSE_BYTES);
    assert.ok(Buffer.byteLength(wire, 'utf8') <= MAX_MCP_PAGE_RESPONSE_BYTES);
    assert.deepEqual(JSON.parse(wire).result.content[0].text, JSON.stringify(closeToLimit, null, 2));
    const tooLarge = { entities: [{ id: 'sample', description: 'x'.repeat(MAX_MCP_PAGE_RESPONSE_BYTES - 100) }] };
    assert.throws(
        () => formatToolResponse('request-id', tooLarge, MAX_MCP_PAGE_RESPONSE_BYTES),
        /PAGE_TOO_LARGE/,
    );
});

test('wire-limit validation measures UTF-8 bytes, not JavaScript string length', () => {
    assert.throws(
        () => formatToolResponse(1, { entities: [{ description: 'ї'.repeat(300_000) }] }, MAX_MCP_PAGE_RESPONSE_BYTES),
        /PAGE_TOO_LARGE/,
    );
});
