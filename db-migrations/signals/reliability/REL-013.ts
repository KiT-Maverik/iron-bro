import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-013.md. No database-managed fields. */
const signal = {
    slug: 'mutable-cached-data-has-no-effective-invalidation-policy',
    name: 'Mutable Cached Data Has No Effective Invalidation Policy',
    summary:
        'A cache stores data that can change but lacks a bounded mechanism to refresh or invalidate stale values when correctness requires it.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A cache holds mutable reference or business data without an effective TTL, source-change notification, version check or explicit invalidation path. It can continue serving outdated values after the source of truth changes, contrary to the feature's consistency and freshness requirements.",
    consequences:
        '- Users and services act on obsolete prices, inventory, entitlements or configuration despite newer authoritative state.\n- Stale values survive deployments or updates longer than allowed and can create cross-instance disagreement.',
    detection:
        "- **Multi-input materialized view (Kleppmann, Ch. 11):** When a cached view joins two mutable relationships (e.g., posts and follows), inspect change handlers for each input, including inserts, deletes and relationship changes. A feed updated only on new posts but not on follow/unfollow will drift despite valid caching; check actual freshness requirements and whether full recomputation or controlled expiration already repairs the view.\n\n- Trace source-of-truth updates and the cache key lifecycle. Determine if each relevant change reaches invalidation/refresh logic, or if stale reads expire within the documented acceptable delay.\n- Inspect cross-instance caches, error paths, cache key/tenant scoping and deploy behavior. Safely change source values under test and verify the consumer eventually sees the permitted new state.\n- Do not report all caches that can become temporarily stale; establish a concrete freshness/consistency invariant and show the configured invalidation does not satisfy it.\n\n**Materialized read models:** When a mirrored or batch-populated table serves a derived copy of mutable authoritative data, trace source updates to refresh/replay logic and compare measured lag with the consumer's allowed staleness. Eventual consistency can be intentional; independent writes to both sides instead warrant AR-015's source-of-truth investigation.",
    remediation:
        '- Choose evidence-based expiry, change-event invalidation, versioned keys or revalidation suited to the business consistency budget.\n- Test update-to-read propagation and failure recovery; avoid indiscriminate full-cache flushes that cause stampedes (PERF-005).',
    exceptions:
        '- Immutable data, explicitly eventual-consistent features or reproducible snapshot semantics may intentionally serve older values. A fixed short TTL can be sufficient when the allowed staleness window is known.',
    supportingPublications: ['designing-data-intensive-applications', 'refactoring-databases', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'refactoring-databases',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
