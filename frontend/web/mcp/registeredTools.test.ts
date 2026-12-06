import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';

/** Source-level allowlist guard complements live authenticated tools/list. */
test('public MCP entrypoint registers every current tool exactly once and no retired issuance tool', () => {
    const route = readFileSync(new URL('../app/api/mcp/route.ts', import.meta.url), 'utf8');
    const actual = [...route.matchAll(/register([A-Z][A-Za-z0-9]+)\(server\)/g)].map((match) =>
        match[1]!.replace(/[A-Z]/g, (letter, position) => (position > 0 ? '_' : '') + letter.toLowerCase()),
    );
    const expected = Object.keys(MCP_TOOL_DEFINITIONS);
    assert.equal(new Set(actual).size, actual.length, 'no duplicate registration');
    assert.deepEqual(actual.sort(), [...expected].sort(), 'registered tools and canonical contracts must match');
    for (const obsolete of [
        'get_signals',
        'get_signals_premium',
        'get_review_signals',
        'get_sampled_signals',
        'complete_review_session',
    ])
        assert.equal(actual.includes(obsolete), false);
});
