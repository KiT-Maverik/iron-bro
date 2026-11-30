import assert from 'node:assert/strict';
import test from 'node:test';

import { applyTestEnv, createTestClient, readUserCredentials, resetTestDb } from './testUtils';

applyTestEnv();

test('change password requires authentication, verifies the old password, and updates credentials', async () => {
    await resetTestDb();

    const client = await createTestClient();
    const registerResponse = await client.post('/api/auth/register').send({
        displayName: 'Auth User',
        email: 'auth@example.com',
        password: 'Sup3rSecurePassphrase!',
    });

    assert.equal(registerResponse.status, 201);

    const accessToken = registerResponse.body.accessToken as string;
    const [credentialBeforeChange] = await readUserCredentials();

    assert.ok(credentialBeforeChange);

    const unauthenticatedResponse = await client.put('/api/users/me/password').send({
        oldPassword: 'Sup3rSecurePassphrase!',
        newPassword: 'N3wSup3rSecurePassphrase!',
    });
    const wrongOldPasswordResponse = await client
        .put('/api/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
            oldPassword: 'WrongPassword123!',
            newPassword: 'N3wSup3rSecurePassphrase!',
        });
    const samePasswordResponse = await client
        .put('/api/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
            oldPassword: 'Sup3rSecurePassphrase!',
            newPassword: 'Sup3rSecurePassphrase!',
        });
    const successResponse = await client
        .put('/api/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
            oldPassword: 'Sup3rSecurePassphrase!',
            newPassword: 'N3wSup3rSecurePassphrase!',
        });
    const [credentialAfterChange] = await readUserCredentials();
    const oldPasswordLoginResponse = await client.post('/api/auth/login').send({
        email: 'auth@example.com',
        password: 'Sup3rSecurePassphrase!',
    });
    const newPasswordLoginResponse = await client.post('/api/auth/login').send({
        email: 'auth@example.com',
        password: 'N3wSup3rSecurePassphrase!',
    });
    const currentAccessTokenResponse = await client.get('/api/auth/me').set('Authorization', `Bearer ${accessToken}`);

    assert.equal(unauthenticatedResponse.status, 401);
    assert.equal(wrongOldPasswordResponse.status, 401);
    assert.equal(wrongOldPasswordResponse.body.error, 'Current password is incorrect');
    assert.equal(samePasswordResponse.status, 400);
    assert.equal(samePasswordResponse.body.error, 'New password must be different from current password');
    assert.equal(successResponse.status, 200);
    assert.equal(successResponse.body.success, true);
    assert.ok(credentialAfterChange);
    assert.notEqual(credentialAfterChange.passwordHash, credentialBeforeChange.passwordHash);
    assert.equal(oldPasswordLoginResponse.status, 401);
    assert.equal(oldPasswordLoginResponse.body.error, 'Invalid credentials');
    assert.equal(newPasswordLoginResponse.status, 200);
    assert.equal(typeof newPasswordLoginResponse.body.accessToken, 'string');
    assert.equal(currentAccessTokenResponse.status, 200);
    assert.equal(currentAccessTokenResponse.body.displayName, 'Auth User');
});
