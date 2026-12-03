import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'tier-scale-out-leaves-a-shared-persistence-bottleneck',
    name: 'Tier Scale-Out Leaves a Shared Persistence Bottleneck',
    summary:
        'Application-tier replication is used to address load while a measured shared datastore constraint still limits throughput.',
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
    problem: `Scaling web or application replicas is treated as proof that an end-to-end request path scales, although all replicas contend for the same database connections, locks, write capacity or hot storage partition. The bottleneck is moved rather than resolved.`,
    consequences: `- Throughput plateaus while instance count and cost increase.
- Database contention, queueing and tail latency worsen during peak load.
- Capacity plans overestimate the benefit of horizontal application scaling.`,
    detection: `Inspect replica/scaling settings and trace request paths into connection pools, shared database queries, locks or hot partitions. Compare representative production/load-test throughput, p95/p99 latency, app replica counts and datastore CPU, IO, connection and lock waits as load increases; rule out an application, network or external-service limit before blaming storage. A code-only review can identify a potential shared choke point, but cannot confirm this signal's measured bottleneck without operating evidence. One database or one connection pool is not itself a defect.

**Evidence tiers:** From repository artifacts, first identify a concrete capacity mechanism (replica autoscaling policy, shared datastore pool limits, hot transactional query or lock contention, and expected load path). This yields only a **capacity hypothesis**. Confirm this signal as a finding only if representative traces, load tests or production metrics establish throughput plateau or worsened latency with datastore saturation as the causal bottleneck. If no runtime/capacity evidence is accessible, explicitly report **not verified — measurements required**, not a confirmed anti-pattern. Do not assume any shared database is inherently unscalable.`,
    remediation: `Address the demonstrated limiting resource rather than adding instances blindly: eliminate unnecessary queries, tune indexes/plans, pool limits or concurrency, and consider caching, partitions or replicas only when consistency and workload requirements support them. Repeat the same representative load/capacity test and compare throughput and tail latency, including new downstream bottlenecks. Do not replace the datastore with a space-based pattern without an explicit complexity, persistence and correctness analysis.`,
    exceptions: `Many centralized databases scale sufficiently for their actual workload. Read replicas, managed storage and admission control may already handle demand. The book's assertion of near-infinite scalability from removing a database is not a measurable guarantee.`,
    supportingPublications: ['software-architecture-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-architecture-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
