import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import * as tools from './index';
import { IRON_BRO_SERVER_INSTRUCTIONS } from './serverInstructions';

test('only the unified review-first tools are publicly registered', () => {
    const names = Object.keys(tools).sort();
    for (const tool of [
        'registerStartReview',
        'registerNextBatch',
        'registerGetCurrentReviewSession',
        'registerGetPendingSignals',
        'registerCloseReview',
        'registerReport',
        'registerGetReviewSession',
        'registerGetSets',
        'registerGetSignal',
        'registerGetNews',
        'registerSubmitFeedback',
    ])
        assert.ok(names.includes(tool), tool);
    for (const obsolete of [
        'registerGetSignals',
        'registerGetSignalsPremium',
        'registerGetSampledSignals',
        'registerGetReviewSignals',
        'registerCompleteReviewSession',
    ])
        assert.ok(!names.includes(obsolete), obsolete);
});

test('server guidance agrees with strict new review, reporting and recovery protocol', () => {
    const text = IRON_BRO_SERVER_INSTRUCTIONS;
    const markdown = readFileSync(join(process.cwd(), 'mcp', 'serverInstructions.md'), 'utf8');
    assert.equal(text, markdown.trim());
    for (const required of [
        'get_signal',
        'get_news',
        'start_review',
        'next_batch',
        'get_current_review_session',
        'get_pending_signals',
        'close_review',
        'get_review_session',
        'report',
        'REPORT_REQUIRED',
        'ASSIGNMENT_REQUIRED',
        'WITHHELD_WARNING',
        'CLOSE_WARNING',
        'SECURITY_REPORTING_BLOCKED',
        'securityAuthorizationToken',
        'reviewSessionId',
        'agentAssignmentId',
        'requestId',
        'idempotencyKey',
        'batchSize',
        'selectionLimit',
        'parallelAgents',
        '10, 20, 30, 40, or 50',
        '24-hour Ainakin Slopwalker',
        '24-hour High Ground',
        'original',
        'signed token',
        'six',
        'consent',
        'source code',
        'false positives',
        'strictly read-only',
        'Unissued',
        'retries',
    ]) {
        assert.ok(text.toLowerCase().includes(required.toLowerCase()), required);
    }
    assert.ok(text.includes('For a single signal pass `signalIds: [UUID]`'));
    assert.ok(!text.includes('for exactly one signal use `signalId`'));
    assert.ok(text.length > 2000);
});
