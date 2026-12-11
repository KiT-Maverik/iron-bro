import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPasswordConstraintStatus, isValidNewPassword } from './passwordPolicy';

test('password checklist and acceptance use identical UTF-8 and trimmed-length rules', () => {
    assert.equal(isValidNewPassword('A sufficiently long password 2026!'), true);
    assert.equal(isValidNewPassword('a'.repeat(12)), false);
    assert.equal(isValidNewPassword('123456789012'), false);
    assert.equal(getPasswordConstraintStatus('A' + 'é'.repeat(128)).maximumLength, false);
    assert.equal(getPasswordConstraintStatus('   A12345678   ').trimmedLength, false);
    assert.equal(getPasswordConstraintStatus('passwordpassword').notCommon, false);
    assert.equal(getPasswordConstraintStatus('').minimumLength, false);
    assert.equal(getPasswordConstraintStatus('').maximumLength, true);
});
