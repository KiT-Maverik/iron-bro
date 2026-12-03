import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-019.md; original ID TE-019. */
const signal = {
    slug: 'uncontrolled-flaky-test-retries',
    name: 'Uncontrolled Flaky Test Retries',
    summary: 'Retries and longer timeouts mask nondeterministic failures instead of fixing their causes.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A test fails nondeterministically, but its workflow responds by increasing timeouts or retry counts without preserving evidence or investigating the cause. This can make the build appear green while the original unsafe state, shared fixture, timing assumption or infrastructure problem persists. Concurrency-sensitive flakiness may indicate an unsafe interleaving, but a flaky test is **not proof of a threading defect**.',
    consequences:
        '- CI passes on the final retry while an earlier genuine failure is hidden from reviewers.\n- Agents and maintainers spend more execution time on repeated runs without narrowing the failure mechanism.\n- Real shared-state, cleanup or timing defects can survive until a more severe production or regression failure occurs.',
    detection:
        'Chapter 22 warns that an infrequent failed concurrent test should not be dismissed as a cosmic-ray or one-off incident merely because immediate reruns pass. Review failure artifacts and shared-state schedules; a retry policy that hides a credible concurrency failure without assigning it for diagnosis is the concern, not the mere availability of a controlled rerun to collect evidence.\nInspect the first failing attempt, not only the final retry status. Collect the error, test seed, execution order, relevant clock/timezone, worker count, resource state, environment and dependency health where available. Reproduce the test alone, in shuffled suites and under controlled load to distinguish inter-test leakage, asynchronous cleanup, a genuine shared-state race and transient external-service failures. Examine whether broad timeouts or unlimited retries were introduced without a documented failure classification, owner or expiry condition. **Confirm** an unresolved failure whose mitigation conceals risk or consumes disproportionate resources; do not assume a race merely because timing is involved. Prefer TE-020 when the primary proven defect is test-to-test state leakage, and CC-043 when credible concurrent behavior lacks adequate interleaving checks.',
    remediation:
        "Keep the first failure's logs and reproducible inputs; classify its mechanism before modifying retry policy. Fix incorrect synchronization, shared fixture lifetime, async waiting or external test setup at the appropriate owner. Replace sleep-based guesses with deterministic completion signals or controlled schedulers when practical. During investigation, use bounded, visible retries with an accountable follow-up and failure-rate monitoring; rerun tests without masking the first attempt after the fix. Genuine external transient faults may warrant an explicit retry policy rather than eliminating all retries.",
    exceptions:
        'A bounded retry for a documented, inherently transient external dependency can be appropriate when it preserves diagnostics and does not hide contractual failures. Slow integration environments may justify measured timeouts. A single intermittent failure requires investigation proportional to severity and recurrence, not an automatic claim of a concurrency bug or an immediate rewrite.',
    supportingPublications: [
        'software-engineering-at-google',
        'clean-code-1e',
        'clean-code-2e',
        'ub-mode-guide-rev-3da62bf',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'clean-code-1e',
    'clean-code-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
