import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildReportAgentPrompt } from './reportAgentPrompt';

test('report prompt distinguishes platform feedback, new signals and later citations', () => {
    const prompt = buildReportAgentPrompt();
    for (const token of [
        'submit_feedback',
        'add_signal',
        'propose_signal_publication',
        'signalProposalId',
        'signalId',
        'supportingPublications',
        'explicit human approval',
    ]) {
        assert.ok(prompt.includes(token), token);
    }
    assert.match(prompt, /Hey, meatbag! What did you find\?/);
    assert.match(buildReportAgentPrompt('missing-error-boundaries'), /unverified navigation hint/);
});
