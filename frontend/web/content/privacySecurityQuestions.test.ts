import assert from 'node:assert/strict';
import test from 'node:test';

import { ReportCheck_Schema, Report_Input_Schema } from '@iron-bro/contracts/mcp';
import { REVIEW_EXPORT_FORMAT, ReviewExport_Schema } from '@iron-bro/contracts/api';

import { qaContent } from './qa.content';
import { buildQaAgentPrompt } from './qaAgentPrompt';

const privacyIds = [
    'source-access',
    'agent-prompt-injection-safety',
    'structured-report-data',
    'partial-disclosure',
    'security-identity-consent',
    'private-history',
    'review-anonymization',
    'backup-retention',
    'offline-review-export',
    'signal-discussions',
    'account-security-identity',
] as const;

function privacyAnswer(id: string): string {
    const entry = qaContent.items.find((item) => item.id === id);
    assert.ok(entry, `Missing canonical Q&A item: ${id}`);
    assert.equal(entry.category, 'privacy');
    return entry.answer;
}

test('privacy URL category remains unique, accessible, and accurately labeled', () => {
    const privacy = qaContent.categories.filter((category) => category.id === 'privacy');
    assert.equal(privacy.length, 1);
    assert.equal(privacy[0]?.label, 'Privacy & Security');
    assert.equal(new Set(qaContent.categories.map((category) => category.id)).size, qaContent.categories.length);
    assert.equal(new Set(qaContent.items.map((item) => item.id)).size, qaContent.items.length);

    for (const id of privacyIds) {
        assert.ok(privacyAnswer(id).length > 0);
    }

    // /qa?category=privacy is resolved by the existing page's category-id filter.
    assert.ok(qaContent.items.some((item) => item.category === privacy[0]?.id));
    assert.match(qaContent.seo.description, /privacy|safeguard|consent/i);
});

test('privacy content documents the contracts without legacy identity or notes promises', () => {
    assert.match(privacyAnswer('source-access'), /coding agent examines code locally/i);
    assert.match(privacyAnswer('source-access'), /other tools/i);

    const injection = privacyAnswer('agent-prompt-injection-safety');
    assert.match(injection, /We provide knowledge; you control execution/);
    assert.match(injection, /untrusted reference data/);
    assert.match(injection, /least-privileged/);
    assert.match(injection, /explicit human approval/);
    assert.match(injection, /no content safeguards can guarantee/);
    assert.match(injection, /Iron Bro is responsible/);
    assert.match(injection, /you are responsible/);
    assert.doesNotMatch(injection, /guaranteed safe|zero risk/i);

    const structured = privacyAnswer('structured-report-data');
    assert.match(structured, /per-check signalId/i);
    assert.match(structured, /optional per-check modelProvenance/i);
    assert.match(structured, /all six bounded technology facets/i);
    assert.match(structured, /Human validation is not an accepted MCP report input field/i);
    assert.match(structured, /userNote and signalFeedbackNote fields are rejected/);
    assert.match(structured, /UTC-day precision/i);

    assert.match(privacyAnswer('partial-disclosure'), /24 hours/);
    assert.match(privacyAnswer('partial-disclosure'), /private review or an unlisted link does not mean/);
    const safeguard = privacyAnswer('security-identity-consent');
    assert.match(safeguard, /trusted SEC/i);
    assert.match(safeguard, /one-time Security step-up/i);
    assert.match(safeguard, /one-use human OTP\/step-up proof/i);
    assert.match(safeguard, /one-hour\) JWT grant/i);
    assert.match(safeguard, /JWT is not consumed on first use/i);
    assert.match(safeguard, /changed owner invalidates the grant/i);
    assert.doesNotMatch(safeguard, /one-use grant|single-use JWT|grant is consumed on first use/i);
    assert.doesNotMatch(safeguard, /public personal profile.*trigger/i);

    const shared = privacyAnswer('private-history');
    assert.match(shared, /bearer credential/i);
    assert.match(shared, /owner-scoped/i);
});

test('the Q&A report-input field list matches the strict MCP schema, not database-only analytics', () => {
    assert.deepEqual(
        Object.keys(ReportCheck_Schema.shape).sort(),
        [
            'signalId',
            'checkStatus',
            'finding',
            'userVerdict',
            'agentSuggestedVerdict',
            'fixStatus',
            'signalFeedback',
            'modelProvenance',
        ].sort(),
    );
    assert.equal('humanValidation' in ReportCheck_Schema.shape, false);
    assert.deepEqual(
        Object.keys(Report_Input_Schema.shape).sort(),
        ['requestId', 'checks', 'projectContext', 'idempotencyKey', 'securityAuthorizationToken'].sort(),
    );
    const validSkippedCheck = {
        signalId: '00000000-0000-4000-8000-000000000001',
        checkStatus: 'skipped',
        finding: 'skipped',
        userVerdict: 'skipped',
        fixStatus: 'skipped',
        signalFeedback: 'not-evaluated',
    };
    assert.equal(ReportCheck_Schema.safeParse(validSkippedCheck).success, true);
    assert.equal(ReportCheck_Schema.safeParse({ ...validSkippedCheck, humanValidation: 'validated' }).success, false);
});

test('integrated but undeployed privacy features and backup risks are labeled without fictional guarantees', () => {
    for (const id of ['review-anonymization', 'offline-review-export', 'signal-discussions']) {
        assert.match(privacyAnswer(id), /implemented in this integration/i, id);
        assert.match(privacyAnswer(id), /not yet deployed|not yet released/i, id);
    }
    const anonymization = privacyAnswer('review-anonymization');
    assert.match(anonymization, /completed or cancelled/i);
    assert.match(anonymization, /open review must first be closed/i);
    assert.match(anonymization, /re-identification/i);
    assert.match(anonymization, /after close/i);

    const backup = privacyAnswer('backup-retention');
    assert.match(backup, /not remove its prior copies from existing backups/i);
    assert.match(backup, /unverified release gates/i);
    assert.doesNotMatch(backup, /backups (?:are|will be) purged within \d+ days/i);
    assert.match(privacyAnswer('offline-review-export'), /browser without uploading/i);
    assert.match(privacyAnswer('signal-discussions'), /not structured review reports/i);
    const identity = privacyAnswer('account-security-identity');
    assert.match(identity, /integrated owner registration flow/i);
    assert.match(identity, /production registration remains disabled/i);
    assert.doesNotMatch(identity, /separate registration integration|being developed/i);
});

test('offline export Q&A matches the only supported unversioned JSON contract', () => {
    const answer = privacyAnswer('offline-review-export');
    assert.match(answer, /strict unversioned `ironbro\.review` JSON export/i);
    assert.match(answer, /`servedOn`.*`checkedOn`.*`reportedOn`/);
    assert.match(answer, /No v1\/v2 archived formats or version compatibility are supported/i);
    assert.match(answer, /scorePolicyVersion: observed-v1.*not a file-format version/i);
    assert.doesNotMatch(answer, /Newly exported files use v2|archived v1 files remain readable/i);
    assert.equal(REVIEW_EXPORT_FORMAT, 'ironbro.review');
    assert.equal('version' in ReviewExport_Schema.shape, false);
    assert.equal(ReviewExport_Schema.shape.scorePolicyVersion.safeParse('observed-v1').success, true);
});

test('machine-readable Q&A and copyable agent prompt use the same privacy answers', () => {
    const machine = JSON.parse(JSON.stringify(qaContent)) as {
        categories: Array<{ id: string; label: string }>;
        items: Array<{ id: string; category: string; question: string; answer: string }>;
    };
    const prompt = buildQaAgentPrompt();

    assert.equal(machine.categories.find((category) => category.id === 'privacy')?.label, 'Privacy & Security');
    assert.ok(prompt.includes('## Privacy & Security'));
    for (const id of privacyIds) {
        const canonical = qaContent.items.find((item) => item.id === id);
        const serialized = machine.items.find((item) => item.id === id);
        assert.ok(canonical, id);
        assert.ok(serialized, id);
        assert.equal(serialized.question, canonical.question);
        assert.equal(serialized.answer, canonical.answer);
        assert.ok(prompt.includes(`### ${canonical.question}\n\n${canonical.answer}`), id);
    }
});
