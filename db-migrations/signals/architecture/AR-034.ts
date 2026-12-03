import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'inactive-data-replicated-across-every-in-memory-processing-unit',
    name: 'Inactive Data Replicated Across Every In-Memory Processing Unit',
    summary:
        'A replicated memory grid distributes substantial cold or unnecessary data to each node despite an explicit memory or replication budget.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['database', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A replicated in-memory data grid includes all or most historical or low-access data in every processing unit. The resident set and replication traffic rise with dataset size rather than the active workload, reducing the ability to scale processing units within available resources.`,
    consequences: `- Memory pressure and warm-up time grow as replicas are added.
- Replication and recovery traffic consume capacity for data rarely read.
- Hot datasets may be evicted or updates delayed behind unnecessary copies.`,
    detection: `Identify actual per-node replication semantics (full copies versus partitions plus metadata), loading paths, retention/TTL, eviction, persistence and recovery. Compare hot-set versus cold-set access, resident memory, startup/scale-out warm-up and replication/recovery traffic with a documented capacity or operational constraint. Confirm the cold data is present on many nodes and creates material cost; dataset size, a cache declaration or a large record count alone cannot establish this signal. Without workload or memory evidence, record a capacity hypothesis rather than a confirmed defect.

**Evidence tiers:** From code/config, identify actual full-replica data-loading configuration, retention and key-selection rules. Then establish that cold data occupies material memory or replication traffic from profiles, production observations or representative load tests. Only the combination supports a finding; if workload access statistics, dataset size or node-level metrics are unavailable, classify the concern as **suspected / insufficient evidence** and request targeted measurements. Avoid mistaking logical replication or metadata copies for full value replication.`,
    remediation: `Keep required hot/shared data resident, but consider excluding cold records from full replication via workload-based partitioning, selective loading, TTL/eviction policies or durable backing storage. Choose actual replica count and retention to meet read locality, recovery time, consistency and failover requirements. Validate memory, warm-up/recovery and read performance before and after; reducing replication blindly can make availability worse.`,
    exceptions: `Small bounded datasets, read-heavy systems and fully replicated reference data can be efficient. Some grids replicate metadata while partitioning values; distinguish actual replication semantics. This signal is not the same as DB-002 (materializing one unbounded query result).`,
    supportingPublications: ['software-architecture-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-architecture-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
