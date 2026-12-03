import assert from 'node:assert/strict';
import test from 'node:test';

import { buildAgentOnboardingPrompt } from './agentOnboardingPrompt';

test('onboarding prompt exposes official site and separate backend URLs without guessing', () => {
    const prompt = buildAgentOnboardingPrompt({
        websiteOrigin: 'https://example.com',
        publicApiBaseUrl: 'https://api.example.com',
    });

    assert.match(prompt, /https:\/\/example\.com\/api\/agents\/home/);
    assert.match(prompt, /https:\/\/example\.com\/api\/agents\/use-cases/);
    assert.match(prompt, /https:\/\/example\.com\/api\/agents\/qa/);
    assert.match(prompt, /https:\/\/example\.com\/llms\.txt/);
    assert.match(prompt, /https:\/\/example\.com\/api\/mcp/);
    assert.match(prompt, /https:\/\/api\.example\.com\/api\/visitor\/signals/);
    assert.match(prompt, /https:\/\/api\.example\.com\/api\/visitor\/sets/);
    assert.doesNotMatch(prompt, /https:\/\/example\.com\/api\/visitor\/signals/);
    assert.match(prompt, /explicit consent/i);
    assert.match(prompt, /not.*assuming|instead of assuming/i);
});

test('onboarding prompt keeps backend origin undisclosed when not configured or invalid', () => {
    for (const publicApiBaseUrl of [null, 'not-an-origin', 'javascript:alert(1)']) {
        const prompt = buildAgentOnboardingPrompt({
            websiteOrigin: 'https://iron-bro.example',
            publicApiBaseUrl,
        });
        assert.match(prompt, /public origin is not configured/i);
        assert.match(prompt, /do not assume the website hosts the visitor API/i);
        assert.doesNotMatch(prompt, /localhost/);
        assert.match(prompt, /OAuth, user registration/);
    }
});
