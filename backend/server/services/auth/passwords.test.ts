import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashPassword, validateNewPassword, verifyPassword } from './passwords.js';

test('password policy rejects trivially weak or oversized inputs', () => {
    for (const weak of [
        'password',
        'a'.repeat(20),
        '123456789012',
        'qwertyqwerty',
        'a'.repeat(300),
        '       1234    ',
    ]) {
        assert.throws(() => validateNewPassword(weak));
    }
    assert.doesNotThrow(() => validateNewPassword('Long,distinct-passphrase!2026'));
});

test('Argon2id uses random salts and never verifies a wrong password', async () => {
    const password = 'Unique passphrase with numbers 229!';
    const first = await hashPassword(password);
    assert.match(first, /^\$argon2id\$v=19\$m=65536,t=3,p=1\$/);
    assert.equal(await verifyPassword(password, first), true);
    assert.equal(await verifyPassword('unrelated passphrase 2026', first), false);
    const second = await hashPassword(password);
    assert.notEqual(first, second);
    assert.equal(await verifyPassword(password, second), true);
    assert.equal(await verifyPassword(password, 'bad$hash'), false);
});
