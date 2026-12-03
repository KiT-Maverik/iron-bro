import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/performance/PERF-005.md; source ID PERF-005. */
const signal = {
    slug: 'cache-invalidation-triggers-a-coordinated-reload-storm',
    name: 'Cache Invalidation Triggers a Coordinated Reload Storm',
    summary:
        'Invalidating popular cached values causes many replicas or callers to refetch the same data simultaneously and overload the origin.',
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
        'A shared invalidation or expiry event evicts the same hot key across instances, after which many concurrent requests independently recompute or refetch the entry. The work is duplicated at the slow origin, producing a load spike exactly when a cache is no longer serving requests.',
    consequences:
        '- Databases or remote dependencies receive a sudden concentrated demand spike; response latency and retries can amplify the outage.\n- Repeated full flushes or synchronized expiry can trigger recurring self-inflicted overload.',
    detection:
        "- Trace nominally read-only display paths for accidental data updates or 'touch' operations that publish invalidations to every replica. A single page view may invalidate many other caches, causing repeated refetches and increasing total load with every new server even if there is no explicit batch flush.\n- Trace expiration/invalidation fan-out, distributed cache semantics and reload behavior for high-traffic keys at production replica count.\n- Test concurrent misses after invalidation at projected replica counts. Count origin fetches per key across all processes—not merely within one worker—and measure queue depths and downstream saturation; distinguish a cross-replica herd from harmless local misses.\n- Distinguish an actual cache refill fan-out from scheduled retry alignment (BE-006) or normal eviction; verify that the origin has a meaningful bottleneck and no existing single-flight or refresh coordination.",
    remediation:
        '- Coalesce concurrent loads per key within each process; where many replicas still stampede the origin, use an appropriately scoped distributed refresh lease, shared cache, origin concurrency cap or bounded refresh queue. Stagger expiry, invalidate only affected entries or prewarm high-demand values as warranted.\n- Where freshness contracts permit, serve stale data during bounded revalidation; otherwise maintain strict freshness and coordinate the reload without risking stuck leases or unbounded waiting. Measure origin-fetch amplification and recovery.',
    exceptions:
        '- Strict consistency can prohibit stale serving, and small/low-traffic caches may safely reload in parallel. An external cache tier may already coalesce hot-key fetches.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
