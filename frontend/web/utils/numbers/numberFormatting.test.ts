import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatCompactNumber } from './formatCompactNumber';
import { formatGroupedNumber } from './formatGroupedNumber';

test('grouped numbers separate each three digits using spaces', () => {
    assert.equal(formatGroupedNumber(0), '0');
    assert.equal(formatGroupedNumber(999), '999');
    assert.equal(formatGroupedNumber(1234), '1 234');
    assert.equal(formatGroupedNumber(123456789), '123 456 789');
    assert.equal(formatGroupedNumber(-1234567), '-1 234 567');
    assert.equal(formatGroupedNumber(12345.678, 2), '12 345.68');
    assert.equal(formatGroupedNumber(-0.125, 3), '-0.125');
});

test('compact numbers use one fractional digit when needed', () => {
    assert.equal(formatCompactNumber(999), '999');
    assert.equal(formatCompactNumber(1000), '1K');
    assert.equal(formatCompactNumber(1100), '1.1K');
    assert.equal(formatCompactNumber(1500000), '1.5M');
    assert.equal(formatCompactNumber(1100000000), '1.1B');
    assert.equal(formatCompactNumber(-1150), '-1.2K');
});
