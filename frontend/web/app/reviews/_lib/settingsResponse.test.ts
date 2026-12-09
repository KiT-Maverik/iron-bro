import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadOwnerSettingsResponse } from './settingsResponse';

class LoginRedirect extends Error {}
const goToLogin = (): never => {
    throw new LoginRedirect('/reviews/login');
};
const paths = ['/api/web/security/safeguards', '/api/web/privacy/anonymization'] as const;

for (const path of paths) {
    test(`${path}: missing browser cookie redirects before calling backend`, async () => {
        let calls = 0;
        await assert.rejects(
            loadOwnerSettingsResponse(
                async () => undefined,
                async () => {
                    calls++;
                    return Response.json({ hidden: true });
                },
                goToLogin,
            ),
            LoginRedirect,
        );
        assert.equal(calls, 0);
    });

    test(`${path}: expired/invalid bearer (401) redirects rather than showing outage`, async () => {
        await assert.rejects(
            loadOwnerSettingsResponse(
                async () => 'expired-bearer',
                async (bearer) => {
                    assert.equal(bearer, 'expired-bearer');
                    return new Response(null, { status: 401 });
                },
                goToLogin,
            ),
            LoginRedirect,
        );
    });

    test(`${path}: authorized backend 503 or network error is unavailable and cannot mutate`, async () => {
        const noMutation = async (_bearer: string) => new Response(null, { status: 503 });
        const result = await loadOwnerSettingsResponse(async () => 'owner-bearer', noMutation, goToLogin);
        assert.equal(result?.status, 503);
        assert.equal(result?.ok, false);
        const offline = await loadOwnerSettingsResponse(
            async () => 'owner-bearer',
            async () => {
                throw new Error('backend connection refused');
            },
            goToLogin,
        );
        assert.equal(offline, null);
    });
}
