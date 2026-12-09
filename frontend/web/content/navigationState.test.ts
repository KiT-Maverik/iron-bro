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
test('public Donate remains available, and old My Reviews is preserved until cabinet #249 ships', () => {
    const hrefs: string[] = homePageContent.footer.links.map((link) => link.href);
    assert.ok(hrefs.includes('/donate'));
    assert.ok(hrefs.includes('/reviews'));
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
    assert.deepEqual(calls, ['human:stale-owner', 'agent:valid-agent']);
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
    assert.deepEqual(calls, ['human']);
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
