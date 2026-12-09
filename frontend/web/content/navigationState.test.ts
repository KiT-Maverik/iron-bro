import assert from 'node:assert/strict';
import test from 'node:test';
import { identityFromSessionResponse, navigationActions } from '../app/_components/navigationState';
import { resolveNavigationIdentity } from '../app/_components/navigationSessionResolver';
import { loginActions } from '../app/_components/navigationLoginContract';
import { homePageContent } from './home.content';

test('anonymous header shows signup and login, not Donate or owner account', () => {
    assert.deepEqual(navigationActions('anonymous'), {
        showLogin: true,
        showSignup: true,
        showDonate: false,
        accountHref: null,
    });
});
test('owner session displays Donate before account avatar and limited agent has a separate route', () => {
    const owner = navigationActions('human');
    const agent = navigationActions('agent');
    assert.equal(owner.showDonate, true);
    assert.equal(owner.accountHref, '/account');
    assert.equal(owner.showLogin, false);
    assert.equal(owner.showSignup, false);
    assert.equal(agent.showDonate, true);
    assert.equal(agent.accountHref, '/my-ironbro');
    assert.equal(agent.showLogin, false);
    assert.equal(agent.showSignup, false);
});
test('My Reviews moves from footer into human-only account, while Donate stays public', () => {
    const hrefs: string[] = homePageContent.footer.links.map((link) => link.href);
    assert.ok(hrefs.includes('/donate'));
    assert.ok(!hrefs.includes('/reviews'));
    assert.equal(navigationActions('human').accountHref, '/account');
    assert.equal(navigationActions('agent').accountHref, '/my-ironbro');
});
test('verified principal checks cannot elevate an agent into an owner', () => {
    const owner = { type: 'human', email: 'a@b.com', ironbros: [] };
    const agent = { type: 'agent', ironbroId: '00000000-0000-4000-8000-000000000001', username: 'ib' };
    assert.equal(identityFromSessionResponse(owner, 'human'), 'human');
    assert.equal(identityFromSessionResponse(agent, 'agent'), 'agent');
    assert.equal(identityFromSessionResponse(agent, 'human'), 'anonymous');
    assert.equal(identityFromSessionResponse(owner, 'agent'), 'anonymous');
    assert.equal(identityFromSessionResponse({ type: 'human' }, 'human'), 'anonymous');
    assert.equal(identityFromSessionResponse(null, 'human'), 'anonymous');
});

test('SSR session selection checks the backend and never escalates an agent token', async () => {
    const calls: string[] = [];
    const verify = async (kind: 'human' | 'agent', token: string) => {
        calls.push(kind + ':' + token);
        return kind === 'agent' && token === 'valid-agent';
    };
    assert.equal(await resolveNavigationIdentity({ human: 'stale-owner', agent: 'valid-agent' }, verify), 'agent');
    assert.deepEqual(calls.sort(), ['agent:valid-agent', 'human:stale-owner']);
    assert.equal(await resolveNavigationIdentity({ human: 'invalid', agent: 'invalid' }, verify), 'anonymous');
    assert.equal(await resolveNavigationIdentity({ agent: 'valid-agent' }, verify), 'agent');
    assert.equal(await resolveNavigationIdentity({}, verify), 'anonymous');
});
test('SSR identity stays human only with valid owner verification, even when both cookies exist', async () => {
    const calls: string[] = [];
    const verify = async (kind: 'human' | 'agent') => {
        calls.push(kind);
        return true;
    };
    assert.equal(await resolveNavigationIdentity({ human: 'valid-owner', agent: 'valid-agent' }, verify), 'human');
    assert.deepEqual(calls.sort(), ['agent', 'human']);
});
test('SSR verification failures fail closed rather than exposing account routes', async () => {
    const fail = async () => {
        throw new Error('backend unavailable');
    };
    assert.equal(await resolveNavigationIdentity({ human: 'token' }, fail), 'anonymous');
    assert.equal(await resolveNavigationIdentity({ agent: 'token' }, fail), 'anonymous');
});

test('modal form actions match Child #248 (native form POST / 303) rather than invented JSON endpoints', () => {
    assert.deepEqual(loginActions, {
        otp: '/api/auth/login/email-start',
        password: '/api/auth/login/password',
        agent: '/api/auth/login/agent',
    });
});

test('both cookies begin independent checks before owner result settles', async () => {
    let finishOwner!: (valid: boolean) => void;
    const owner = new Promise<boolean>((resolve) => {
        finishOwner = resolve;
    });
    const called: string[] = [];
    const decision = resolveNavigationIdentity({ human: 'slow', agent: 'fast' }, async (kind) => {
        called.push(kind);
        return kind === 'human' ? owner : true;
    });
    await Promise.resolve();
    await Promise.resolve();
    assert.deepEqual(called.sort(), ['agent', 'human']);
    finishOwner(false);
    assert.equal(await decision, 'agent');
});

test('fast valid owner wins without awaiting a slow agent; slow owner can fall back to fast agent', async () => {
    let finishAgent!: (valid: boolean) => void;
    const agent = new Promise<boolean>((resolve) => {
        finishAgent = resolve;
    });
    const decision = resolveNavigationIdentity({ human: 'valid', agent: 'slow' }, async (kind) =>
        kind === 'human' ? true : agent,
    );
    assert.equal(await decision, 'human');
    finishAgent(true);

    let finishOwner!: (valid: boolean) => void;
    const owner = new Promise<boolean>((resolve) => {
        finishOwner = resolve;
    });
    const fallback = resolveNavigationIdentity({ human: 'slow', agent: 'valid' }, async (kind) =>
        kind === 'human' ? owner : true,
    );
    finishOwner(false);
    assert.equal(await fallback, 'agent');
});

test('missing cookies trigger zero calls, and rejected or revoked credentials fail closed', async () => {
    let count = 0;
    const verify = async () => {
        count++;
        throw new Error('503 or revoked');
    };
    assert.equal(await resolveNavigationIdentity({}, verify), 'anonymous');
    assert.equal(count, 0);
    assert.equal(await resolveNavigationIdentity({ human: 'forged', agent: 'revoked' }, verify), 'anonymous');
    assert.equal(count, 2);
});

test('concurrent backend failures consume one deadline, not two serial deadlines', async () => {
    const deadline = 90;
    const started = Date.now();
    const identity = await resolveNavigationIdentity(
        { human: 'h', agent: 'a' },
        async () => new Promise<boolean>((resolve) => setTimeout(() => resolve(false), deadline)),
    );
    assert.equal(identity, 'anonymous');
    assert.ok(Date.now() - started < deadline * 2 + 75, 'parallel checks should not add two serial waiting periods');
});
