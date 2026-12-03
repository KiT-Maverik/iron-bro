import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-011.md. No database-managed fields. */
const signal = {
    slug: 'oversized-server-session-state-multiplies-replication-cost',
    name: 'Oversized Server Session State Multiplies Replication Cost',
    summary:
        'A session stores large mutable object graphs that are serialized, retained or replicated on many requests instead of storing minimal identifiers.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The session payload contains entire carts, search result collections, entity graphs or other large objects rather than compact identifiers or necessary transient facts. A clustered system replicates, serializes or persists that state frequently, often once per request, multiplying the cost across users and instances.',
    consequences:
        '- Session count and payload size multiply RAM, network and CPU usage, substantially reducing capacity under traffic spikes.\n- Failover/replication may become too expensive and be disabled, increasing user-facing lost work; serialization versioning adds compatibility risk.',
    detection:
        '- Identify session write points and serialized state shape, including nested collections; estimate representative and worst-case serialized bytes per session.\n- Trace persistence/replication cadence across requests and replicas; measure memory/GC, session serialization, transfer bytes and recovery behavior under representative concurrency.\n- Do not report the presence of an object or session by itself: verify volume, lifecycle, replication mode and consequential overhead. Distinguish this from REL-010, where the problem is creating sessions unnecessarily at all.',
    remediation:
        '- Store stable references/IDs and compact workflow state; retrieve durable entity data as needed, and persist user work where appropriate for continuity.\n- Measure actual replication costs and adapt retention/eviction policy without silently breaking checkout or accessibility workflows. Keep sensitive state outside insecure client stores.',
    exceptions:
        '- Small, deliberately self-contained session objects and bounded client-less state can be appropriate; a stateless service with external session storage may have different resource budgets and trade-offs.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
