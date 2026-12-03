import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/performance/PERF-004.md; source ID PERF-004. */
const signal = {
    slug: 'cache-maintenance-costs-exceed-its-reuse-benefit',
    name: 'Cache Maintenance Costs Exceed Its Reuse Benefit',
    summary:
        'A cache retains cheap, short-lived or rarely reused entries whose memory and maintenance cost outweighs avoided recomputation.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An application caches values regardless of whether they will be reused or are expensive to recompute. The cache's bookkeeping, key construction, memory retention, invalidation and lookup costs consume resources without a proportional reduction in expensive work.",
    consequences:
        '- Cache memory displaces working memory, increases collection or eviction churn, and can make a service slower than a direct calculation.\n- Complex invalidation and warmup mechanisms create operational failure modes for values that did not need caching.',
    detection:
        "- Identify the data's generation/retrieval cost, change rate, entry size, hit/miss rate, cold-start cost and any eviction/expiration behavior.\n- Profile representative requests with and without the cache when feasible. Confirm whether entries are reused sufficiently often to offset retention and invalidation cost.\n- Do not flag a low hit rate alone if miss cost is exceptionally high, or confuse this signal with REL-006, which concerns genuinely unbounded growth rather than low-value *bounded* caching.",
    remediation:
        '- Remove or narrow caches that provide no meaningful reuse benefit; compute inexpensive values directly and cache only expensive values with a realistic reuse horizon.\n- Right-size cache storage to measured working sets and validate end-to-end performance and data correctness after changes.',
    exceptions:
        '- Rarely accessed items can still warrant caching when their misses are very costly or latency-sensitive; a small bounded cache may have negligible downside.',
    supportingPublications: ['code-complete-2e', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
