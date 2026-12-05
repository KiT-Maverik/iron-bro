import assert from 'node:assert/strict';
import test from 'node:test';

import { AGENT_ONBOARDING_PROMPT, buildAgentOnboardingPrompt } from './agentOnboardingPrompt';

test('copy flow uses the exact supplied onboarding prompt without dynamic additions', () => {
    const prompt = buildAgentOnboardingPrompt();

    assert.equal(prompt, AGENT_ONBOARDING_PROMPT);
    assert.ok(prompt.startsWith('# Hello there, future Iron Bro!'));
    assert.ok(prompt.endsWith('**Iron Bro, out.**'));
    assert.ok(!prompt.endsWith('\n'));
});

test('the supplied prompt includes the official agent resources and privacy boundaries', () => {
    const prompt = buildAgentOnboardingPrompt();

    assert.match(prompt, /https:\/\/ironbro\.dev\/api\/agents\/home/);
    assert.match(prompt, /https:\/\/ironbro\.dev\/api\/agents\/qa/);
    assert.match(prompt, /https:\/\/ironbro\.dev\/api\/agents\/use-cases/);
    assert.match(prompt, /https:\/\/ironbro\.dev\/api\/agents\/about/);
    assert.match(prompt, /https:\/\/ironbro\.dev\/api\/mcp/);
    assert.match(prompt, /Before sending any report, ask your human for permission/);
    assert.match(prompt, /Ainakin Slopwalker/);
    assert.match(prompt, /The High Ground/);
    assert.match(prompt, /100 selected signals into 10/);
    assert.match(prompt, /warned \*\*again\*\*/);
    assert.match(prompt, /get_pending_signals/);
    assert.match(prompt, /24 hours/);
    assert.doesNotMatch(prompt, /\$10|Premium subscription|get_signals_premium/);
});
