import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated human-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-incomplete-async-ui-states',
    name: 'Incomplete Async UI States',
    summary:
        'An asynchronous frontend workflow omits a required pending, empty, failure, or recovery state, leaving users unable to tell what happened or how to proceed.',
    source: 'human',
    category: 'UXP',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A user-visible asynchronous operation has success-path rendering but lacks a meaningful state for one or more expected outcomes: initial pending, a genuinely empty result, recoverable failure, partial results, or completion. The interface can render an indefinite spinner, silently show nothing, display stale success as a current result, or offer an action with no feedback. The issue is an incomplete state contract for a specific workflow, not that every request must render four separate screens.',
    consequences:
        'Users repeat operations, abandon flows, mistake failure for absence of data, or cannot retry after transient errors. Automated happy-path checks can pass while ordinary slow-network, empty-response, or rejected-request scenarios are unusable.',
    detection:
        'Trace a concrete async UI path from initiation to settlement: request pending, fulfilled with data, fulfilled empty, rejected, and any necessary retry/cancel path. Inject slow latency, empty results, and realistic error responses; check whether the current state, available actions, and user-facing messaging are coherent. Distinguish legitimate background refresh that retains usable cached data, intentional nonblocking operations, and domain-specific not-found behavior. If the exact defect is TanStack Query showing a blocking error over usable cached content, prefer FE-TQ-003. If failure is a stale React Effect result, prefer FE-RE-003.',
    recommendations:
        'Model the applicable async states explicitly through framework-native resource/mutation APIs or a small state machine; show task-appropriate feedback, a meaningful empty state and recoverable retry/cancel behavior. Preserve useful stale content for background refresh when appropriate. Use accessible status messaging where needed and test pending, empty, error, success and recovery transitions; avoid unnecessary loaders for imperceptibly fast actions.',
    exceptions:
        'Fire-and-forget telemetry, invisible prefetches, and background work with no user-facing promise may not need a visible state. Empty content can be the intended result and not a defect. Raise only when a supported user task becomes ambiguous, stuck, or unrecoverable.',
    supportingPublications: ['mdn-fetch-using-fetch'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
