import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rewardTaskEligibility, type CompletionForEligibility } from './rewardPolicy.js';

const now = new Date('2026-12-11T12:00:00Z');
const day = 24 * 60 * 60 * 1000;
const approved = (ageDays: number): CompletionForEligibility => ({
    status: 'approved',
    submittedAt: new Date(now.getTime() - ageDays * day - 1000),
    reviewedAt: new Date(now.getTime() - ageDays * day),
});
const pending: CompletionForEligibility = { status: 'pending', submittedAt: now, reviewedAt: null };
const rejected: CompletionForEligibility = { status: 'rejected', submittedAt: now, reviewedAt: now };

test('unsubmitted and rejected tasks are available', () => {
    assert.deepEqual(rewardTaskEligibility(null, [], now), {
        visible: true,
        available: true,
        pending: false,
        reason: null,
    });
    assert.equal(rewardTaskEligibility(null, [rejected], now).available, true);
});
test('pending submissions cannot be duplicated even after prior approval', () => {
    const state = rewardTaskEligibility(604800, [pending, approved(9)], now);
    assert.deepEqual(state, { visible: true, available: false, pending: true, reason: 'pending' });
});
test('one-time tasks never become available after approval', () => {
    const state = rewardTaskEligibility(null, [approved(200)], now);
    assert.equal(state.visible, false);
    assert.equal(state.reason, 'completed');
});
test('weekly tasks remain hidden until seven days after approval', () => {
    assert.equal(rewardTaskEligibility(604800, [approved(6)], now).reason, 'cooldown');
    assert.equal(rewardTaskEligibility(604800, [approved(7)], now).available, true);
    assert.equal(rewardTaskEligibility(604800, [approved(8)], now).visible, true);
});
test('an earlier approval does not bypass the latest approval cooldown', () => {
    assert.equal(rewardTaskEligibility(604800, [rejected, approved(1), approved(50)], now).reason, 'cooldown');
});
