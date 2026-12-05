import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import * as tools from './index';
import { IRON_BRO_SERVER_INSTRUCTIONS } from './serverInstructions';

test('barrel exposes the available MCP tool registrations', () => {
    assert.deepEqual(Object.keys(tools).sort(), [
        'registerAddSignal',
        'registerCompleteReviewSession',
        'registerCreateReporterProfile',
        'registerCreateReviewCiToken',
        'registerCreateWebLoginCode',
        'registerDeletePrivateSet',
        'registerGetPrivateSets',
        'registerGetReporterProfile',
        'registerGetReviewProfiles',
        'registerGetReviewSession',
        'registerGetReviewSignals',
        'registerGetSampledSignals',
        'registerGetSets',
        'registerGetSignals',
        'registerGetSignalsPremium',
        'registerGetThresholds',
        'registerProposeSignalPublication',
        'registerReport',
        'registerRevokeReviewCiToken',
        'registerSavePrivateSet',
        'registerSaveReviewProfile',
        'registerSetThresholds',
        'registerSubmitFeedback',
    ]);
});

test('server instructions explain contextual signals, consent and contribution', () => {
    const instructions = IRON_BRO_SERVER_INSTRUCTIONS;
    const markdown = readFileSync(join(process.cwd(), 'mcp', 'serverInstructions.md'), 'utf8');
    assert.equal(instructions, markdown.trim());
    assert.match(markdown, /^# Iron Bro — MCP Server Instructions/m);
    assert.match(markdown, /^## STANDARD OPERATING PROCEDURE — REVIEW WORKFLOW/m);
    for (const heading of [
        'Step 1 — Request context-relevant signals',
        'Step 2 — Inspect the codebase and present findings',
        'Step 3 — Obtain owner decisions, then ask permission and report',
        'Step 4 — Request additional signals only if needed',
        'Step 5 — Offer to contribute genuinely new signals',
    ]) {
        assert.ok(markdown.includes('### ' + heading), `Missing SOP step: ${heading}`);
    }
    assert.match(markdown, /not mathematically anonymous/i);
    assert.match(markdown, /Never transmit company\/repository\/project names/i);
    assert.match(markdown, /`category` as the \*\*primary problem filter\*\*/);
    assert.match(markdown, /at least one is required/);
    assert.match(markdown, /get_sets/);
    assert.match(
        markdown,
        /retrieve signals → inspect the actual project → present findings → obtain owner decisions → obtain disclosure consent → call/,
    );
    assert.match(markdown, /coordinating human or authorized orchestrator owns the decision/);
    assert.match(markdown, /do not silently dismiss findings/i);
    for (const category of [
        'AIE',
        'ARC',
        'CDQ',
        'MNT',
        'CRS',
        'SEC',
        'PRF',
        'RLB',
        'TST',
        'ALY',
        'UXP',
        'OBS',
        'EFC',
    ]) {
        assert.ok(markdown.includes(`\`${category}\``), `Missing taxonomy guidance for ${category}`);
    }
    for (const area of ['frontend', 'backend', 'api', 'types', 'mcp', 'rag', 'agent-skills']) {
        assert.ok(markdown.includes(`\`${area}\``), `Missing review area guidance for ${area}`);
    }
    assert.match(markdown, /propose a concrete new category or area/);
    assert.match(markdown, /architectureStyles/);
    assert.match(markdown, /microfrontends/);
    assert.match(markdown, /`other` for a known but unlisted architecture/);
    assert.match(markdown, /not classified, not universal/);
    assert.match(markdown, /never as a fallback/);
    assert.match(markdown, /projectContext[\s\S]*size[\s\S]*cursor/);
    assert.match(markdown, /all-`withheld` report/i);
    assert.match(markdown, /if the proposal is approved and displayed/i);
    assert.match(markdown, /^## REPORTING — WHY IT MATTERS/m);
    assert.match(markdown, /^## GROWING THE CATALOG/m);
    assert.match(markdown, /^## IMPROVING IRON BRO — PLATFORM FEEDBACK/m);
    assert.match(markdown, /submit_feedback/);
    for (const fragment of [
        'AI-generated code',
        'NOT an absolute anti-pattern',
        'deliberate',
        'ONE DELIVERY -> ONE COMPLETED REPORT -> NEXT FREE DELIVERY',
        'Premium deliveries do not require reporting',
        'ask for informed consent',
        'privacy-withheld report',
        'EVERY issued signal',
        "checkStatus='withheld'",
        'Optional notes can be omitted',
        'skipped',
        'not-found',
        'REPORT_REQUIRED',
        'new, reusable',
        'add_signal',
        'LinkedIn',
        'AI-native engineer',
        'attributeToMyAccount',
        'supportingPublications',
        'moderated',
    ]) {
        assert.ok(instructions.includes(fragment), `Missing instructions: ${fragment}`);
    }
    assert.ok(instructions.length > 1800);
});
