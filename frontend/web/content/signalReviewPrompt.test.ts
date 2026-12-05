import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildSignalReviewPrompt } from './signalReviewPrompt';

test('single-signal prompt uses the exact published ID and real review-session MCP flow', () => {
    const id = '00000000-0000-4000-8000-000000000123';
    const prompt = buildSignalReviewPrompt({
        id,
        code: 'SEC-001',
        name: 'Missing authorization checks',
        summary: 'Privileged actions should enforce authorization.',
    });
    assert.match(prompt, /Hey, fellow machine! This is Iron Bro/);
    assert.match(prompt, /https:\/\/ironbro\.dev\/api\/mcp/);
    assert.match(prompt, /start_review/);
    assert.match(prompt, /selectionLimit: 1/);
    assert.match(prompt, /signalId: "00000000-0000-4000-8000-000000000123"/);
    assert.match(prompt, /batchSize/);
    assert.doesNotMatch(prompt, /get_signals_premium/);
    assert.match(prompt, /requestId/);
    assert.match(prompt, /idempotencyKey/);
    assert.match(prompt, /get_review_session/);
    assert.match(prompt, /explicit disclosure permission/);
    assert.match(prompt, /withheld/);
    assert.match(prompt, /authentication/);
    assert.match(prompt, /Missing authorization checks/);
    assert.doesNotMatch(prompt, /get_signal\(/);
});
