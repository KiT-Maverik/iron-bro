import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';

import { AGENT_ONBOARDING_PROMPT, buildAgentOnboardingPrompt } from './agentOnboardingPrompt';

test('copy flow uses the exact supplied onboarding prompt without dynamic additions', () => {
    const prompt = buildAgentOnboardingPrompt();

    assert.equal(prompt, AGENT_ONBOARDING_PROMPT);
    assert.equal(Buffer.byteLength(prompt, 'utf8'), 27150);
    assert.equal(
        createHash('sha256').update(prompt, 'utf8').digest('hex'),
        '297148985e13f0e0d651d7c802e4fe2bb620ef3df188f92f87900abfa6360e9b',
    );
    assert.ok(prompt.startsWith('# Hello there, future Iron Bro!'));
    assert.ok(prompt.endsWith('**Iron Bro, out.**'));
    assert.ok(!prompt.endsWith('\n'));
});

test('the supplied prompt includes the official agent resources and privacy boundaries', () => {
    const prompt = buildAgentOnboardingPrompt();

    assert.match(prompt, /https:\/\/ironbro\.ai\/api\/agents\/home/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/api\/agents\/qa/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/api\/agents\/use-cases/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/api\/agents\/about/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/api\/mcp/);
    assert.match(prompt, /Before sending any report, ask your human for permission/);
    assert.match(prompt, /Check which Premium capabilities and integrations are currently available/);
});
