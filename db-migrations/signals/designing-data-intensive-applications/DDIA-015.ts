import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-015.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-secondary-index-query-fans-out-across-all-shards-without-a-workload-bound',
    name: 'Secondary-Index Query Fans Out Across All Shards Without a Workload Bound',
    summary:
        'A frequent selective query must contact every partition because its search attribute does not determine a target shard or indexed routing path.',
    source: 'ai',
    category: 'PRF',
    areas: ['database', 'data-pipelines'],
    problem:
        'Data are partitioned by primary key while a hot query filters by a different field. With only partition-local secondary indexes or no suitable global routing index, one logical lookup requires scatter/gather across the entire shard set. The cost grows with cluster size even when the result is small.',
    consequences:
        '- Query fan-out, network overhead and slowest-shard latency increase as more nodes are added.\n- Search capacity and tail latency scale poorly despite selective predicates.',
    detection:
        '- Trace the exact query and partitioning key through query planner or gateway; determine how many shards are contacted for representative selective requests.\n- Check local/global secondary-index availability, query frequency, result count, and whether the fan-out is intentional for full-cluster analytics.\n- Do not flag a legitimately broad distributed query or assume all local indexes are a defect; establish unreasonable fan-out under a required workload.',
    remediation:
        '- Introduce an appropriately partitioned global/term index, materialized lookup, alternate access path or query routing strategy if justified.\n- Maintain secondary indexes consistently with primary writes, and measure added write cost, staleness and read fan-out.',
    exceptions:
        '- Low-frequency administrative searches and broad analytics may reasonably query all partitions.\n- A database may efficiently coordinate bounded scatter/gather for the actual workload; shard count alone does not prove harm.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
