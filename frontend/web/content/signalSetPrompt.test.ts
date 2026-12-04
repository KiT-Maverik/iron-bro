import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildSignalSetReviewPrompt } from './signalSetPrompt';

test('signal set prompt identifies the exact set and real Iron Bro MCP tools', () => {
    const id = '00000000-0000-4000-8000-000000000044';
    const prompt = buildSignalSetReviewPrompt({ id, name: 'Clean Code' });

    assert.match(prompt, /Iron Bro \(https:\/\/ironbro\.dev\)/);
    assert.match(prompt, /https:\/\/ironbro\.dev\/api\/mcp/);
    assert.match(prompt, /Clean Code/);
    assert.match(prompt, new RegExp(id, 'g'));
    assert.match(prompt, /get_signals/);
    assert.match(prompt, /get_signals_premium/);
    assert.match(prompt, /idempotencyKey/);
    assert.match(prompt, /pagination\.nextCursor/);
    assert.match(prompt, /explicit permission before calling/);
    assert.match(prompt, /report/);
    assert.match(prompt, /authentication/);
    assert.doesNotMatch(prompt, /https:\/\/ironbro\.dev\/api\/mcp\/sets/);
});
