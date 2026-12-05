import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import {
    WebAccess_Output_Schema,
    WebReviewProgress_Output_Schema,
    WebCurrentReviewProgress_Output_Schema,
} from './webReviews';

test('a new account has all advanced capabilities and no fabricated expiry', () => {
    const capabilities = {
        'review:start-sequential': true,
        'review:resume-existing': true,
        'review:report-issued': true,
        'review:recover-distributed-assignment': true,
        'review:read-history': true,
        'review:finish-existing': true,
        'review:create-distributed': true,
        'review:sample-signals': true,
        'signals:premium-delivery': true,
        'signals:use-saved-profile': true,
        'signals:use-thresholds': true,
        'review-profile:read': true,
        'review-profile:write': true,
        'thresholds:read': true,
        'thresholds:write': true,
        'private-set:read': true,
        'private-set:write': true,
        'ci:read-issued-token': true,
        'ci:create-token': true,
        'ci:revoke-token': true,
    };
    assert.ok(
        WebAccess_Output_Schema.safeParse({
            tier: 'the-high-ground',
            restrictionExpiresAt: null,
            capabilities,
        }).success,
    );
    assert.ok(
        WebAccess_Output_Schema.safeParse({
            tier: 'ainakin-slopwalker',
            restrictionExpiresAt: '2026-12-06T00:00:00.000Z',
            capabilities: { ...capabilities, 'review:create-distributed': false },
        }).success,
    );
});

test('ten distributed assignments represent issued and unissued separately, without signal payloads', () => {
    const assignments = Array.from({ length: 10 }, (_, index) => ({
        agentAssignmentId: randomUUID(),
        slot: index + 1,
        status: index === 0 ? 'completed' : index === 1 ? 'in_progress' : 'not_started',
        assignedSignals: 10,
        issued: index === 0 ? 10 : index === 1 ? 5 : 0,
        reported: index === 0 ? 10 : index === 1 ? 3 : 0,
        pending: index === 1 ? 2 : 0,
        pendingDeliveries: index === 1 ? 1 : 0,
        notIssued: index === 0 ? 0 : index === 1 ? 5 : 10,
        canIssueNext: index === 2,
    }));
    const progress = {
        reviewSessionId: randomUUID(),
        status: 'open',
        batchSize: 10,
        total: 100,
        issued: 15,
        reported: 13,
        pending: 2,
        pendingDeliveries: 1,
        notIssued: 85,
        assignments,
    };
    assert.ok(WebReviewProgress_Output_Schema.safeParse({ progress }).success);
    assert.equal(progress.notIssued, 85);
    assert.equal(assignments.filter((a) => a.status === 'not_started').length, 8);
    assert.equal(progress.pending, 2);
    assert.equal(progress.pendingDeliveries, 1);
    assert.equal(
        WebReviewProgress_Output_Schema.safeParse({
            progress: { ...progress, assignments: [{ ...assignments[0], signals: ['private finding'] }] },
        }).success,
        false,
        'progress projection rejects full signals and private findings',
    );
});

test('no open review returns null; sequential review has no fake assignment', () => {
    assert.ok(WebCurrentReviewProgress_Output_Schema.safeParse({ review: null }).success);
    assert.ok(WebCurrentReviewProgress_Output_Schema.safeParse({ review: null, signals: [] }).success === false);
    assert.ok(
        WebReviewProgress_Output_Schema.safeParse({
            progress: {
                reviewSessionId: randomUUID(),
                status: 'completed',
                batchSize: 10,
                total: 10,
                issued: 10,
                reported: 10,
                pending: 0,
                pendingDeliveries: 0,
                notIssued: 0,
                assignments: [],
            },
        }).success,
    );
});
