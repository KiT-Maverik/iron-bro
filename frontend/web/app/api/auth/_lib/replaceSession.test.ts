import assert from 'node:assert/strict';
import { test } from 'node:test';
import { revokeBeforeSessionSwitch, type RevokeBackend } from './replaceSession';

test('fresh sign-in requires no old-cookie revocation', async () => {
    let calls = 0;
    await revokeBeforeSessionSwitch({ nextScope: 'human', nextToken: 'new' }, async () => {
        calls++;
        return { ok: true };
    });
    assert.equal(calls, 0);
});

test('successful human switch revokes both old principal types', async () => {
    const calls: string[] = [];
    const backend: RevokeBackend = async (path, _body, token) => {
        calls.push(path + ':' + token);
        return { ok: true };
    };
    await revokeBeforeSessionSwitch(
        {
            ownerToken: 'old-human',
            agentToken: 'old-agent',
            nextScope: 'human',
            nextToken: 'new-human',
        },
        backend,
    );
    assert.deepEqual(calls, ['/api/web/owner/logout:old-human', '/api/web/agent/logout:old-agent']);
});

test('idempotent re-delivery of same owner session does not revoke itself', async () => {
    const calls: string[] = [];
    await revokeBeforeSessionSwitch(
        { ownerToken: 'replayed', agentToken: 'old-agent', nextToken: 'replayed', nextScope: 'human' },
        async (path, _body, token) => {
            calls.push(path + ':' + token);
            return { ok: true };
        },
    );
    assert.deepEqual(calls, ['/api/web/agent/logout:old-agent']);
});

test('HTTP 503 on prior owner revocation rejects switch and cleans replacement', async () => {
    const calls: string[] = [];
    const backend: RevokeBackend = async (path, _body, token) => {
        calls.push(path + ':' + token);
        return { ok: token !== 'old-human' };
    };
    await assert.rejects(
        revokeBeforeSessionSwitch(
            {
                ownerToken: 'old-human',
                nextScope: 'human',
                nextToken: 'new-human',
            },
            backend,
        ),
        /SESSION_SWITCH_REVOKE_FAILED/,
    );
    assert.deepEqual(calls, ['/api/web/owner/logout:old-human', '/api/web/owner/logout:new-human']);
});

test('network failure on old agent revocation prevents owner elevation', async () => {
    const calls: string[] = [];
    const backend: RevokeBackend = async (path, _body, token) => {
        calls.push(path + ':' + token);
        if (token === 'old-agent') throw new Error('Timeout');
        return { ok: true };
    };
    await assert.rejects(
        revokeBeforeSessionSwitch(
            {
                agentToken: 'old-agent',
                nextScope: 'human',
                nextToken: 'new-human',
            },
            backend,
        ),
        /SESSION_SWITCH_REVOKE_FAILED/,
    );
    assert.deepEqual(calls, ['/api/web/agent/logout:old-agent', '/api/web/owner/logout:new-human']);
});

test('failed agent-to-owner switch stays failed when cleanup also fails', async () => {
    let calls = 0;
    await assert.rejects(
        revokeBeforeSessionSwitch(
            {
                ownerToken: 'old-human',
                nextScope: 'agent',
                nextToken: 'new-agent',
            },
            async () => {
                calls++;
                return { ok: false };
            },
        ),
        /SESSION_SWITCH_REVOKE_FAILED/,
    );
    assert.equal(calls, 2);
});
