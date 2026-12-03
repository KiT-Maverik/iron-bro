import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-008.md. No database-managed fields. */
const signal = {
    slug: 'peer-to-peer-service-coordination-scales-superlinearly',
    name: 'Peer-to-Peer Service Coordination Scales Superlinearly',
    summary:
        'Each added service instance creates broad new peer connections or coordination traffic without a justified scaling bound.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A replicated service performs all-to-all connections, broadcasts or peer coordination whose total load scales approximately with the square of participating instances. Production node counts make a topology that worked with one or two test nodes expensive or unstable.',
    consequences:
        '- Network connection counts, coordination chatter and failure-recovery work rise disproportionately with replicas.\n- Test environments with tiny replica counts mask production topology bottlenecks.',
    detection:
        '- Check whether adding one cluster member requires updating connection or membership lists on **every** existing member. A broad peer identity table can cause both O(n²) configuration changes and network communication; do not infer incorrectness when membership/discovery protocols are expressly designed for bounded small clusters.\n- Identify peer discovery, per-peer subscriptions, gossip/heartbeat and replicated message paths, and derive connection/message complexity relative to deployment replica count.\n- Compare intended production scale to fan-out, file descriptor, network and memory budgets. Distinguish bounded gossip meshes, sparsely connected clusters and legitimately small all-to-all groups.\n- Require a supported scale/budget that makes the growth material; O(n²) alone is not a defect for a cluster with a known small maximum size.',
    remediation:
        '- Use brokered pub/sub, bounded fan-out, sharding, hierarchical coordination or sparse/gossip topology where appropriate and supported by delivery requirements.\n- Test with realistic projected instance counts and transitions, while considering new operational dependencies and failure modes from introduced brokers.',
    exceptions:
        '- A bounded small membership group or consensus protocol may intentionally require broad peer connectivity. Replacing direct traffic can add more complexity than it saves.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
