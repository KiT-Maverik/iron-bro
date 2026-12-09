import assert from 'node:assert/strict';
import test from 'node:test';

import { qaContent } from './qa.content';
import { buildQaAgentPrompt } from './qaAgentPrompt';

const privacyIds = [
    'source-access',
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

    const structured = privacyAnswer('structured-report-data');
    assert.match(structured, /signal IDs/i);
    assert.match(structured, /model provenance/i);
    assert.match(structured, /bounded technology facets/i);
    assert.match(structured, /userNote and signalFeedbackNote fields are rejected/);
    assert.match(structured, /not a current universal guarantee/i);

    assert.match(privacyAnswer('partial-disclosure'), /24 hours/);
    assert.match(privacyAnswer('partial-disclosure'), /private review or an unlisted link does not mean/);
    assert.match(privacyAnswer('security-identity-consent'), /trusted SEC/i);
    assert.match(privacyAnswer('security-identity-consent'), /one-time Security step-up/i);
    assert.doesNotMatch(privacyAnswer('security-identity-consent'), /public personal profile.*trigger/i);

    const shared = privacyAnswer('private-history');
    assert.match(shared, /bearer credential/i);
    assert.match(shared, /owner-scoped/i);
});

test('unreleased privacy features and backup risks are labeled without fictional guarantees', () => {
    for (const id of ['review-anonymization', 'offline-review-export', 'signal-discussions']) {
        assert.match(privacyAnswer(id), /planned|not yet/i, id);
    }
    const anonymization = privacyAnswer('review-anonymization');
    assert.match(anonymization, /completed or cancelled/i);
    assert.match(anonymization, /open review must first be closed/i);
    assert.match(anonymization, /re-identification/i);
    assert.match(anonymization, /after close/i);

    const backup = privacyAnswer('backup-retention');
    assert.match(backup, /not remove its prior copies from existing backups/i);
    assert.match(backup, /must be verified/i);
    assert.doesNotMatch(backup, /backups (?:are|will be) purged within \d+ days/i);
    assert.match(privacyAnswer('offline-review-export'), /browser without uploading/i);
    assert.match(privacyAnswer('signal-discussions'), /not structured review reports/i);
    assert.match(privacyAnswer('account-security-identity'), /separate registration integration/i);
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
