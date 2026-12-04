import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-030.md; source ID TE-030. */
const signal = {
    slug: 'automated-tests-without-verified-outcomes',
    name: 'Automated Tests Without Verified Outcomes',
    summary:
        'Tests execute scenarios but rely on humans to inspect logs or output instead of failing automatically when a specified expectation is violated.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An ostensibly automated regression test invokes the system but never makes a machine-checkable assertion about the consequential outcome. It may print data, capture a screenshot or only check that execution completed, leaving a human to decide whether the result is correct.',
    consequences:
        '- A green test run can coexist with incorrect functional behavior.\n- CI and agents cannot use the check as reproducible regression evidence.\n- Failures may be missed or diagnosed long after the change that introduced them.',
    detection:
        'Identify the observable outcome each purported automated regression test claims to protect. Inspect verification for print-only checks, screenshots without comparison, swallowed exceptions, unconditional passes or assertions of successful process completion where completion is not the contract. Supply a controlled incorrect output: would the test fail?\n\nA snapshot comparison counts if its baseline is credible, and checking process status may suffice if that is the actual guarantee. Distinguish TE-035 (incorrect verification helper), TE-039 (one required indirect effect omitted) and TE-042 (manual intervention needed before the test can execute).',
    remediation:
        'State the expected observable result and enforce it with an assertion, trusted baseline comparison or captured contractual side effect. Assert expected exceptions explicitly rather than swallowing failures. Keep unfinished automated checks visibly failing during development or explicitly quarantined with an owner and restoration condition; do not let them silently pass. Demonstrate that a representative incorrect outcome turns the check red.',
    exceptions:
        'Exploratory scripts, diagnostic probes and performance observation may intentionally emit data for human analysis; label them accordingly rather than presenting them as self-checking regression tests.',
    supportingPublications: ['code-complete-2e', 'xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
