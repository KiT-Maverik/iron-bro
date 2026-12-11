import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sampleSignals, type PriorSignalCheck, type SampleCandidate } from './sampleSignals.js';

const candidates: SampleCandidate[] = [
    { id: 'A', category: 'security', areas: ['api'] },
    { id: 'B', category: 'security', areas: ['frontend', 'backend'] },
    { id: 'C', category: 'correctness', areas: ['frontend'] },
    { id: 'D', category: 'correctness', areas: ['backend'] },
    { id: 'E', category: 'performance', areas: ['api'] },
];
const checked = (signalId: string, finding: string, userVerdict: string | null = null): PriorSignalCheck => ({
    signalId,
    finding,
    userVerdict,
    checkStatus: 'checked',
    checkedAt: new Date('2026-01-01'),
});

test('seeded random deterministic within a frozen candidate pool, unique and not ordered by ID', () => {
    const a = sampleSignals(candidates, [], 'random', 3, 'seed');
    const b = sampleSignals(candidates, [], 'random', 3, 'seed');
    assert.deepEqual(a.ids, b.ids);
    assert.equal(new Set(a.ids).size, 3);
    assert.equal(a.candidateCount, 5);
});
test('balanced distributes categories; with fixed category balances areas', () => {
    const result = sampleSignals(candidates, [], 'balanced', 3, 'balanced');
    assert.equal(new Set(result.ids.map((id) => candidates.find((c) => c.id === id)!.category)).size, 3);
    const onlySecurity = candidates.filter((c) => c.category === 'security');
    const inAreas = sampleSignals(onlySecurity, [], 'balanced', 2, 'balanced', new Set(), true);
    assert.equal(new Set(inAreas.ids).size, 2);
    assert.equal(inAreas.effectiveMode, 'balanced');
});
test('unexplored relies only on checked history, not merely served', () => {
    const history = [checked('A', 'not-found'), { ...checked('B', 'suspected'), checkStatus: 'served' }];
    const result = sampleSignals(candidates, history, 'unexplored', 4, 's');
    assert.equal(result.ids.includes('A'), false);
    assert.equal(result.ids.includes('B'), true);
});
test('regression prioritizes human-confirmed over merely suspected but never invents confirmation', () => {
    const history = [checked('C', 'suspected'), checked('E', 'suspected', 'confirmed')];
    const result = sampleSignals(candidates, history, 'regression', 2, 's');
    assert.deepEqual(result.ids, ['E', 'C']);
    assert.equal(sampleSignals(candidates, [], 'regression', 2, 's').effectiveMode, 'random');
});
test('review-excluded modes return fewer on exhaustion, while regression may revisit prior IDs', () => {
    const served = new Set(['A', 'B', 'C', 'D']);
    const random = sampleSignals(candidates, [], 'random', 5, 'seed', served);
    assert.deepEqual(random.ids, ['E']);
    assert.equal(random.excludedCount, 4);
    assert.equal(sampleSignals(candidates, [], 'regression', 5, 'seed', served).ids.length, 5);
});
