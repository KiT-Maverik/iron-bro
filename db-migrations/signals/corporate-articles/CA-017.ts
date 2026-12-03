import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-017.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-invalid-test-input-mistaken-for-verification',
    name: 'Invalid Test Input Mistaken for Verification',
    summary:
        'A success-path change is considered verified because an endpoint properly rejects deliberately invalid test input.',
    source: 'ai',
    category: 'TST',
    areas: ['tests', 'ci-cd'],
    problem:
        'For a task that requires maintaining or enabling successful behavior, a verification script sends nonexistent IDs or otherwise invalid data, sees HTTP 400 or a similar expected validation error and declares the implementation working. The test never reaches the changed success path.',
    consequences:
        '- Breaking SDK upgrades, integration changes and business logic defects evade detection.\n- Reviewers mistake negative-path correctness for end-to-end success evidence.',
    detection:
        '- Identify the behavior that the task claims to verify: a successful operation, a deliberate rejection path, or both. Read the actual request parameters, fixture provenance, HTTP response and server-side effects.\n- Check whether the submitted customer/account/object IDs are valid for the isolated test environment. For a success-path requirement, require a valid request that reaches the modified integration and produces its documented postconditions, not merely an expected 4xx response.\n- Preserve valid negative-path evidence as such. Raise a finding only when a failed/invalid test was misleadingly treated as proof of an unrelated successful flow.',
    remediation:
        '- Create valid sandbox test data and verify the successful operation as well as relevant errors.\n- Make validation reports record input class, status and postconditions; do not label expected HTTP errors as success-path proof.',
    exceptions:
        '- An error-handling-only change can be correctly verified by invalid input tests.\n- Expected 4xx responses are meaningful negative-path evidence, just not proof of a successful unrelated use case.',
    supportingPublications: ['article-stripe-blog-can-ai-agents-build-real-stripe-integrations'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-stripe'] as const satisfies readonly SignalSetSlug[];
export default signal;
