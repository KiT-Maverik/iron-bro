import assert from 'node:assert/strict';
import test from 'node:test';
import { identityFromSessionResponse, navigationActions } from '../app/_components/navigationState';
import { homePageContent } from './home.content';

test('anonymous header offers signup and login but never owner identity or Donate', () => {
    assert.deepEqual(navigationActions('anonymous'), {
        showLogin: true,
        showSignup: true,
        showDonate: false,
        accountHref: null,
    });
});

test('human session shows Donate before owner avatar and agent cannot navigate to owner cabinet', () => {
    const owner = navigationActions('human');
    const agent = navigationActions('agent');
    assert.equal(owner.showDonate, true);
    assert.equal(owner.accountHref, '/account');
    assert.equal(owner.showSignup, false);
    assert.equal(owner.showLogin, false);
    assert.equal(agent.showDonate, true);
    assert.equal(agent.accountHref, '/account/agent');
    assert.equal(agent.showSignup, false);
    assert.equal(agent.showLogin, false);
});

test('Donate stays in public footer while My Reviews moves into My Account', () => {
    const hrefs: string[] = homePageContent.footer.links.map((link) => link.href);
    assert.ok(hrefs.includes('/donate'));
    assert.ok(!hrefs.includes('/reviews'));
});

test('session principal is never inferred from untrusted or malformed responses', () => {
    assert.equal(identityFromSessionResponse(null), 'anonymous');
    assert.equal(identityFromSessionResponse({ principalType: 'owner' }), 'anonymous');
    assert.equal(identityFromSessionResponse({ principalType: 'human', authenticated: false }), 'anonymous');
    assert.equal(identityFromSessionResponse({ principalType: 'human', authenticated: true }), 'human');
    assert.equal(identityFromSessionResponse({ principalType: 'agent', authenticated: true }), 'agent');
    assert.equal(identityFromSessionResponse({ principalType: true }), 'anonymous');
});
