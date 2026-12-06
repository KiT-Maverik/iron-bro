import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated human-proposed frontend code-review signal. */
const signal = {
    slug: 'frontend-uncontrolled-search-request-frequency',
    name: 'Uncontrolled Search Request Frequency',
    summary:
        'A search-as-you-type interface initiates avoidably expensive requests at input-event frequency without suitable demand control or cancellation.',
    source: 'human',
    category: 'PRF',
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A user-facing search, filter, address lookup, or autocomplete sends a new costly request for nearly every keystroke or transient input update even though the product does not need each intermediate query. Repeated requests may continue after the query is replaced, compete for bandwidth, trigger rate limits, or keep server work active. The problem is uncontrolled demand relative to the workflow and service budget, not the absence of a particular debounce utility.',
    consequences:
        'Search feels sluggish, unnecessary server cost and traffic accumulate, API quotas or rate limits are reached, and users may see flickering pending indicators. Busy input sequences can produce overlapping requests even where visible results stay correct.',
    detection:
        'Trace text input through the event handler, query key, cache, debounce/throttle behavior, cancellation and network calls. Type realistic strings at different speeds and inspect request volume, caching, aborted or stale requests, server cost, and perceived latency. Prove that unnecessary intermediate requests matter; distinguish purpose-built low-cost client filtering, incremental streaming, or deliberate per-keystroke remote search. If the defect is instead stale results overwriting newer results, report the corresponding async race signal; if requests recur without any relevant input change, consider PERF-007.',
    recommendations:
        'Choose demand control suited to the interaction: debounce after typing pauses, throttle bounded high-frequency updates, minimum query length, request cancellation via AbortSignal, caching or deduplication and reasonable server-side limits. Keep results associated with the current query and retain fast, accessible feedback. Test rapid typing, deletion, clearing, slow networks, keyboard navigation and existing result reuse; do not impose arbitrary delay on every search.',
    exceptions:
        'Small in-memory searches, intentionally real-time low-cost APIs, accessible suggestion workflows requiring prompt updates, and already-deduplicated/cached searches may be correct without debounce. There is no universal request-count threshold.',
    supportingPublications: ['mdn-abort-controller'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
