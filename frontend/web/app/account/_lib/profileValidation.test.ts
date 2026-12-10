import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aliasFeedback, bioFeedback, displayNameFeedback } from './profileValidation';

test('required errors appear for empty Display name and Alias, but Bio remains optional', () => {
    assert.deepEqual(displayNameFeedback(''), { invalid: true, error: 'is required' });
    assert.deepEqual(displayNameFeedback('   '), { invalid: true, error: 'is required' });
    assert.deepEqual(aliasFeedback(''), { invalid: true, error: 'is required' });
    assert.deepEqual(bioFeedback(''), { invalid: false, error: null });
});

test('alias diagnostics distinguish spaces, Unicode, special symbols, case and reserved names', () => {
    assert.equal(aliasFeedback('iron bro').error, 'no spaces');
    assert.equal(aliasFeedback('iron\tbro').error, 'no spaces');
    assert.equal(aliasFeedback('іронбро').error, 'no unicode');
    assert.equal(aliasFeedback('iron🤖').error, 'no unicode');
    assert.equal(aliasFeedback('iron_bro').error, 'no special symbols');
    assert.equal(aliasFeedback('@ironbro').error, 'no special symbols');
    assert.equal(aliasFeedback('Ironbro').error, 'lowercase only');
    assert.equal(aliasFeedback('1ironbro').error, 'must start with a letter');
    assert.equal(aliasFeedback('admin').error, 'is taken');
    assert.equal(aliasFeedback('ironbro-prime', true).error, 'is taken');
    assert.deepEqual(aliasFeedback('ironbro-prime'), { invalid: false, error: null });
});

test('length issues are signalled by the existing red counter rather than extra text', () => {
    assert.deepEqual(aliasFeedback('ab'), { invalid: true, error: null });
    assert.deepEqual(aliasFeedback('a'.repeat(65)), { invalid: true, error: null });
    assert.deepEqual(displayNameFeedback('a'), { invalid: true, error: null });
    assert.deepEqual(bioFeedback('🤖'.repeat(501)), { invalid: true, error: null });
    assert.deepEqual(bioFeedback('🤖'.repeat(500)), { invalid: false, error: null });
});
