import assert from 'node:assert/strict';
import { test } from 'node:test';
import { containsLikelyCredential, normalizeFeedbackMessage, platformFeedbackHash } from './platformFeedback.utils.js';

test('feedback hashes are stable across line endings but sensitive to type and content', () => {
    assert.equal(normalizeFeedbackMessage('  line 1\r\nline 2  '), 'line 1\nline 2');
    assert.equal(platformFeedbackHash('bug', 'hello\r\nworld'), platformFeedbackHash('bug', ' hello\nworld '));
    assert.notEqual(platformFeedbackHash('bug', 'hello'), platformFeedbackHash('problem', 'hello'));
    assert.notEqual(platformFeedbackHash('bug', 'hello'), platformFeedbackHash('bug', 'Hello'));
    assert.match(platformFeedbackHash('bug', 'hello'), /^[a-f0-9]{64}$/);
});

test('detects high-confidence credentials without treating HTML as executable', () => {
    assert.equal(containsLikelyCredential('-----BEGIN PRIVATE KEY-----'), true);
    assert.equal(containsLikelyCredential('Bearer abcdefghijklmnopqrstuvwxyz123'), true);
    assert.equal(containsLikelyCredential('The UI displays <script>alert(1)</script> as text'), false);
});
