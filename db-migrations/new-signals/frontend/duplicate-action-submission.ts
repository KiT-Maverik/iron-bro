import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated human-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-duplicate-action-submission',
    name: 'Duplicate Action Submission',
    summary:
        'A non-idempotent UI action permits overlapping submissions that can create duplicate records, transactions, or incompatible mutations.',
    source: 'human',
    category: 'CRS',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A submit, save, purchase, invitation, or similar action can start again while the same logical command is already in flight, and the workflow lacks an effective single-flight or deduplication contract. Rapid clicks, pressing Enter repeatedly, or tapping both primary and keyboard submission paths can issue overlapping requests. The issue is demonstrated harmful duplication, not merely that a button remains enabled during loading.',
    consequences:
        'Duplicate objects, repeated side effects, inconsistent optimistic state, conflicting updates, and multiple payments or messages may result. Users can unintentionally trigger costly or irreversible work, while basic single-click tests appear correct.',
    detection:
        'Identify a non-idempotent action and the complete submission routes (button clicks, form submit, keyboard, retry, programmatic trigger). Reproduce rapid repeats under slow networking and inspect client pending state, request IDs, server behavior, and resulting persisted effects. Confirm that multiple submissions cause a real invariant violation or undesirable duplicate. Do not flag intentionally repeatable actions, harmless idempotent requests, or server-deduplicated workflows merely because repeated input is possible.',
    recommendations:
        'Provide a coherent in-flight guard shared by all UI entry points and give accessible pending feedback. For consequential or retryable mutations, enforce idempotency or unique command semantics on the authoritative server as well: disabling a button cannot prevent retries, multiple tabs, network replays, or malicious calls. Release the guard on success, failure and cancellation as appropriate, and test rapid click/Enter and retried requests without losing recoverability.',
    exceptions:
        'Some interactions, such as incrementing a counter or issuing independent messages, deliberately support repeats. Existing backend idempotency and a clearly designed multi-action contract can make overlapping requests safe. A disabled control alone is neither sufficient evidence of correctness nor always the appropriate UX.',
    supportingPublications: ['mdn-html-button-disabled'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
