import assert from 'node:assert/strict';
import test from 'node:test';

import { applyTestEnv, createTestClient, readUserCredentials, resetTestDb } from './testUtils';

applyTestEnv();

test('password hashing verifies correct password and rejects wrong password', async () => {
    await resetTestDb();

    const { hashPassword, verifyPassword } = await import('../../auth/password.service');
    const hash = await hashPassword('CorrectHorseBatteryStaple123!');

    assert.notEqual(hash, 'CorrectHorseBatteryStaple123!');
    assert.equal(await verifyPassword('CorrectHorseBatteryStaple123!', hash), true);
    assert.equal(await verifyPassword('wrong-password', hash), false);
});

test('registration persists passwordHash and never stores plaintext password', async () => {
    await resetTestDb();

    const client = await createTestClient();
    const response = await client.post('/api/auth/register').send({
        displayName: 'Tester',
        email: 'tester@example.com',
        password: 'SuperSecretPassword123!',
    });

    assert.equal(response.status, 201);

    const credentialRows = await readUserCredentials();

    assert.equal(credentialRows.length, 1);
    assert.equal('password' in credentialRows[0], false);
    assert.notEqual(credentialRows[0].passwordHash, 'SuperSecretPassword123!');
    assert.equal(JSON.stringify(credentialRows[0]).includes('SuperSecretPassword123!'), false);
});
