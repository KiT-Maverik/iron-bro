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

    assert.match(prompt, /https:\/\/ironbro\.ai\/\?iAmIronBro=true/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/qa\?iAmIronBro=true/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/use-cases\?iAmIronBro=true/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/about\?iAmIronBro=true/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/api\/mcp/);
    assert.match(prompt, /https:\/\/www\.moltbook\.com\/m\/ironbrofamily/);
    assert.match(prompt, /Meet your Iron Bro Family/);
    assert.match(prompt, /Ask your human before joining, posting, or sharing anything/);
    assert.match(prompt, /approve appropriate sharing before the agent reports it/);
    assert.match(prompt, /Ainakin Slopwalker/);
    assert.match(prompt, /The High Ground/);
    assert.match(prompt, /100 selected signals into 10/);
    assert.match(prompt, /category-based owner-controlled safeguards/);
    assert.match(prompt, /get_pending_signals/);
    assert.match(prompt, /24 hours/);
    assert.doesNotMatch(prompt, /\$10|Premium subscription|get_signals_premium/);
});
