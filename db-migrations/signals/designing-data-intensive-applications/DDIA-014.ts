import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-014.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-shard-routing-uses-hash-modulo-mutable-node-count',
    name: 'Shard Routing Uses Hash Modulo Mutable Node Count',
    summary:
        'Client or service computes key placement as hash(key) modulo the current number of storage nodes, creating large data movement whenever membership changes.',
    source: 'ai',
    category: 'ARC',
    areas: ['database'],
    problem:
        'A routing strategy directly binds the partition of each persistent key to the count of currently available nodes via hash(key) % N. Adding or removing a node remaps a large fraction of existing keys, rather than moving a bounded share through a stable logical partition map.',
    consequences:
        '- Routine scaling and failover can require widespread data copying, load spikes and cache misses.\n- Misaligned routing and data movement may result in unavailable or mistakenly missing records during membership changes.',
    detection:
        '- Find shard routers, client SDK overrides and migration scripts that derive physical placement from a changing node count.\n- Simulate a membership change and compute the fraction of existing keys whose assigned owner changes; inspect the actual data-transfer and routing protocol.\n- Check whether modulo is applied to a fixed count of _logical_ buckets rather than a changing number of physical nodes; that is not the same issue.',
    remediation:
        '- Use a stable set of logical partitions assigned to nodes, consistent hashing or a database-managed partition map with bounded relocation.\n- Update routing atomically or with safe redirects while moving data; verify key availability during node additions and removals.',
    exceptions:
        '- A fixed cluster with no planned rebalancing and a deliberately rebuilt dataset may tolerate such an assignment.\n- Modulo across stable virtual partitions can be valid when only bucket-to-node placement changes.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
