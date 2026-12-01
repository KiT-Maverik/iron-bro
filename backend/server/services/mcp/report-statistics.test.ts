import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collectStatisticDeltas, type ReportedCheck } from './report-statistics.js';

const served: ReportedCheck = {
  signalId:'CI-001', checkStatus:'served', finding:null, userVerdict:null, fixStatus:null, userNote:null,
};
const withheld: ReportedCheck = {
  signalId:'CI-001', checkStatus:'withheld', finding:'withheld',
  userVerdict:'withheld', fixStatus:'withheld', userNote:'withheld',
};
const checked: ReportedCheck = {
  signalId:'CI-001', checkStatus:'checked', finding:'suspected',
  userVerdict:'confirmed', fixStatus:'fixed', userNote:'private note must not leak',
};

const entry = (values: ReturnType<typeof collectStatisticDeltas>, parameter: string, value: string) =>
  values.find(item => item.parameter === parameter && item.value === value)?.count;

test('a newly disclosed result increments all five dimensions, without leaking free text', () => {
  const deltas = collectStatisticDeltas([{before: served, after: checked}]);
  assert.equal(deltas.length, 5);
  assert.equal(entry(deltas, 'userNote', 'provided'), 1);
  assert.equal(deltas.some(d => d.value.includes('private note')), false);
  assert.equal(entry(deltas, 'finding', 'suspected'), 1);
});

test('withheld remains distinct from skipped and an unreported check', () => {
  const deltas = collectStatisticDeltas([{before: served, after: withheld}]);
  assert.equal(deltas.length, 5);
  assert.equal(deltas.every(d => d.value === 'withheld' && d.count === 1), true);
});

test('identical retries have zero statistical impact', () => {
  assert.deepEqual(collectStatisticDeltas([{before: checked, after: checked}]), []);
});

test('replacing a report retracts old counts and increments new categories', () => {
  const deltas = collectStatisticDeltas([{before: withheld, after: checked}]);
  assert.equal(entry(deltas, 'checkStatus', 'withheld'), -1);
  assert.equal(entry(deltas, 'checkStatus', 'checked'), 1);
  assert.equal(entry(deltas, 'userNote', 'withheld'), -1);
  assert.equal(entry(deltas, 'userNote', 'provided'), 1);
  assert.equal(deltas.reduce((sum, d) => sum + d.count, 0), 0);
});

test('multiple submissions touching the same bucket collapse into a single UPSERT', () => {
  const changes = [{before: served, after: withheld}, {before: served, after: withheld}];
  const deltas = collectStatisticDeltas(changes);
  assert.equal(deltas.length, 5);
  assert.equal(entry(deltas,'checkStatus','withheld'), 2);
});
