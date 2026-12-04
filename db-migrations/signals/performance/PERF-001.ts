import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/performance/PERF-001.md; source ID PERF-001. */
const signal = {
    slug: 'aggregate-connection-pool-capacity-exceeds-dependency-budget',
    name: 'Aggregate Connection Pool Capacity Exceeds Dependency Budget',
    summary:
        "Per-instance connection or worker pool limits multiply across replicas beyond the downstream service's realistic capacity.",
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Each application instance allocates or may open a configured pool of connections or workers, but the team sizes it in isolation. At production replica count, total possible concurrent pool usage exceeds the database, broker or service's connection, memory, process or throughput limits, including failover/consolidation scenarios.",
    consequences:
        '- The downstream system spends resources maintaining excessive idle/active connections or fails under replica scale-out or failover.\n- Increasing each application pool to eliminate local wait time can move contention downstream and reduce end-to-end throughput.',
    detection:
        '- Compute upper bounds across replicas, process instances, pools and rollout/failover overlap; include min/idle/max pool behavior rather than assuming all configured capacity is always allocated.\n- Compare aggregate budgets with actual backend connection limits, memory, workload throughput, queueing and measured saturation at representative peak and failover.\n- Verify that there is no shared proxy/multiplexer or external cap that effectively bounds usage. Do not treat a large pool setting alone as a performance defect.',
    remediation:
        '- Right-size pools at the system level, bound aggregate concurrency, use connection multiplexing or a shared pooler when appropriate, and adjust autoscaling limits alongside backend budgets.\n- Observe checkout wait time and backend active connection/CPU/memory metrics; load-test both regular peak and degraded/failover conditions.',
    exceptions:
        '- Idle/lazy pools may consume little actual capacity and deliberate overprovisioning is acceptable when effective upstream bounds and backend headroom make it safe.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
