import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SIGNAL_SET_TYPES } from './setTypes.js';
import { signalSetTypeValues } from '@iron-bro/contracts/api';

test('Signal Set types are unique and include dynamic and AI providers without an All option', () => {
    const types = SIGNAL_SET_TYPES.map((option) => option.value);
    assert.equal(new Set(types).size, types.length);
    assert.deepEqual(types, [...signalSetTypeValues]);
    assert.ok(types.includes('dynamic'));
    assert.ok(types.includes('ai-providers'));
    assert.ok(!types.some((type) => String(type) === 'all'));
    const labels = SIGNAL_SET_TYPES.map((option) => option.label);
    const alphabetizedLabels = [...labels].sort((a, b) => a.localeCompare(b, 'en'));
    assert.deepEqual(labels, alphabetizedLabels);
});
