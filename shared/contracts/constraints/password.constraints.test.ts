import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPasswordConstraintStatus, isValidNewPassword } from './password.constraints';

test('six independent requirements', () => {
    const valid = 'Abcdefghi1!2';
    assert.equal(isValidNewPassword(valid), true);
    for (const [password, rule] of [
        ['Abcdefgh1!2', 'minimumLength'],
        [valid + 'a'.repeat(245), 'maximumLength'],
        ['abcdefghi1!2', 'uppercase'],
        ['ABCDEFGHI1!2', 'lowercase'],
        ['Abcdefghij!k', 'digit'],
        ['Abcdefghij12', 'specialCharacter'],
    ] as const) {
        const status = getPasswordConstraintStatus(password);
        assert.deepEqual(Object.keys(status).filter((key) => !status[key as keyof typeof status]), [rule]);
        assert.equal(isValidNewPassword(password), false);
    }
});

test('UTF-8 byte boundaries', () => {
    assert.equal(isValidNewPassword('Aa1!' + 'é'.repeat(4)), true);
    assert.equal(isValidNewPassword('Aa1!' + 'é'.repeat(3)), false);
    assert.equal(isValidNewPassword('Aa1!' + 'é'.repeat(126)), true);
    assert.equal(isValidNewPassword('Aa1!' + 'é'.repeat(127)), false);
    assert.equal(isValidNewPassword('Aa1' + ' '.repeat(9)), true);
    assert.equal(isValidNewPassword(''), false);
});
