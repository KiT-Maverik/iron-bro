import assert from 'node:assert/strict';
import test from 'node:test';
import { identityFromSessionResponse, navigationActions } from '../app/_components/navigationState';
import { homePageContent } from './home.content';

test('anonymous header shows signup and login, not Donate or owner account', () => {
    assert.deepEqual(navigationActions('anonymous'), {
        showLogin: true, showSignup: true, showDonate: false, accountHref: null,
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
test('the public footer has Donate, and My Reviews moves to account nav', () => {
    const hrefs: string[] = homePageContent.footer.links.map((link) => link.href);
    assert.ok(hrefs.includes('/donate'));
    assert.ok(!hrefs.includes('/reviews'));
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
