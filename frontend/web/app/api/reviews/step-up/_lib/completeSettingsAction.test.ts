import assert from 'node:assert/strict';
import { test } from 'node:test';
import { completeSettingsAction } from './completeSettingsAction';

const uuid = 'ee5e35dd-f809-4aa9-9fb5-f8e2e76004e2';
const proof = 'ibhuman_' + 'a'.repeat(43);
const body = { category: 'SEC', requireHumanApproval: false, expectedRequireHumanApproval: true };
const pref = { autoAnonymizeAfterHours: 4, expectedAutoAnonymizeAfterHours: null };

test('a confirmed SEC change uses scoped OTP then a single owner-policy PUT', async () => {
    const calls: Array<{ path: string; init: RequestInit }> = [];
    const result = await completeSettingsAction('safeguard-update', body, uuid, '12345678', async (path, init) => {
        calls.push({ path, init });
        if (calls.length === 1) return Response.json({ stepUpToken: proof });
        return Response.json({ ironbroId: uuid, policies: [] });
    });
    assert.equal(result, 'safeguard-updated');
    assert.equal(calls.length, 2);
    assert.equal(calls[0].path, '/api/web/security/step-up-verify');
    assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
        challengeId: uuid,
        code: '12345678',
        action: 'safeguard-update',
        payload: body,
    });
    assert.equal(calls[1].path, '/api/web/security/safeguards');
    assert.equal(calls[1].init.method, 'PUT');
    assert.deepEqual(JSON.parse(String(calls[1].init.body)), body);
    assert.equal((calls[1].init.headers as Record<string, string>)['x-ironbro-human-stepup'], proof);
});

test('consumed or expired OTP never performs the privileged policy PUT', async () => {
    for (const status of [401, 403, 409, 429]) {
        let calls = 0;
        const result = await completeSettingsAction('safeguard-update', body, uuid, '12345678', async () => {
            calls++;
            return new Response(null, { status });
        });
        assert.equal(result, null);
        assert.equal(calls, 1);
    }
});

test('stale expected value (409) and consumed step-up proof (403) never claim success', async () => {
    for (const status of [403, 409]) {
        let calls = 0;
        const result = await completeSettingsAction('safeguard-update', body, uuid, '12345678', async () => {
            calls++;
            return calls === 1 ? Response.json({ stepUpToken: proof }) : new Response(null, { status });
        });
        assert.equal(result, null);
        assert.equal(calls, 2);
    }
});

test('privacy preference uses the same OTP lifecycle but a distinct endpoint/action', async () => {
    const calls: Array<{ path: string; init: RequestInit }> = [];
    const result = await completeSettingsAction('anonymization-update', pref, uuid, '12345678', async (path, init) => {
        calls.push({ path, init });
        return calls.length === 1
            ? Response.json({ stepUpToken: proof })
            : Response.json({ ironbroId: uuid, autoAnonymizeAfterHours: 4, upcomingClosedReviews: [] });
    });
    assert.equal(result, 'anonymization-updated');
    assert.deepEqual(JSON.parse(String(calls[0].init.body)).payload, pref);
    assert.equal(calls[1].path, '/api/web/privacy/anonymization');
    assert.equal((calls[1].init.headers as Record<string, string>)['x-ironbro-human-stepup'], proof);
});

test('malformed success response cannot become a success redirect', async () => {
    await assert.rejects(
        completeSettingsAction('safeguard-update', body, uuid, '12345678', async (_path, init) =>
            init.method === 'POST'
                ? Response.json({ stepUpToken: proof })
                : Response.json({ ironbroId: uuid, policies: [{ category: 'SEC', requireHumanApproval: 'false' }] }),
        ),
    );
});

test('a multi-category Apply is confirmed with one OTP and committed with one atomic PUT', async () => {
    const payload = {
        updates: [
            { category: 'SEC', requireHumanApproval: false, expectedRequireHumanApproval: true },
            { category: 'CDQ', requireHumanApproval: true, expectedRequireHumanApproval: false },
        ],
    };
    const calls: Array<{ path: string; init: RequestInit }> = [];
    const result = await completeSettingsAction('safeguards-update', payload, uuid, '12345678', async (path, init) => {
        calls.push({ path, init });
        return calls.length === 1 ? Response.json({ stepUpToken: proof })
            : Response.json({ ironbroId: uuid, policies: [] });
    });
    assert.equal(result, 'safeguard-updated');
    assert.equal(calls.length, 2);
    assert.deepEqual(JSON.parse(String(calls[0].init.body)), {
        challengeId: uuid, code: '12345678', action: 'safeguards-update', payload,
    });
    assert.equal(calls[1].path, '/api/web/security/safeguards');
    assert.deepEqual(JSON.parse(String(calls[1].init.body)), payload);
    assert.equal((calls[1].init.headers as Record<string, string>)['x-ironbro-human-stepup'], proof);
});
