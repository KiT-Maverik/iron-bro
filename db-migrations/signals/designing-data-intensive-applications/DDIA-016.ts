import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-016.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-failure-triggered-rebalancing-amplifies-existing-cluster-overload',
    name: 'Failure-Triggered Rebalancing Amplifies Existing Cluster Overload',
    summary:
        'Automatic failover or partition movement treats overloaded but live nodes as dead and initiates costly redistribution that worsens the overload.',
    source: 'ai',
    category: 'RLB',
    areas: ['data-pipelines', 'infrastructure'],
    problem:
        'A membership or shard manager interprets slow heartbeats under high load as certain node death and immediately transfers partitions or reassigns work. The resulting data copying and routing changes add load to already struggling neighbors, potentially causing successive false failure declarations.',
    consequences:
        '- Failure-recovery automation can trigger a cascading capacity collapse rather than restore service.\n- Repeated shard movement, unavailable ranges and thrashing can extend a transient overload into a long outage.',
    detection:
        '- Trace liveness thresholds, failure declarations and automatic rebalancing logic, including controls on concurrent moves and per-node bandwidth.\n- Stress a subset of nodes with legitimate slow requests; verify whether the scheduler differentiates suspected unresponsiveness from confirmed loss and limits movement under saturation.\n- Check cooldowns, hysteresis, admission rules and operational controls. Automatic rebalancing is not inherently unsafe.',
    remediation:
        '- Set evidence-based failure detection and conservative movement limits; decouple liveness suspicion from mass data redistribution.\n- Throttle or pause rebalancing during cluster saturation, add staged handoff/cooldowns and exercise recovery simulations with partial failures.',
    exceptions:
        '- Well-tested coordination systems may safely and rapidly rebalance under failures using quorum and bounded handoffs.\n- An offline system whose availability is not important may reasonably use simpler recovery rules.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
