import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-012.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-monotonic-partition-key-concentrates-current-writes',
    name: 'Monotonic Partition Key Concentrates Current Writes',
    summary:
        'Range-partitioned storage uses a steadily increasing leading key so current writes concentrate on one active partition while other partitions are mostly idle.',
    source: 'ai',
    category: 'PRF',
    areas: ['database', 'data-pipelines'],
    problem:
        'Records are sharded by the leading portion of an increasing timestamp, sequence or otherwise monotonic key. When most writes concern the newest range, the active partition receives substantially more demand than the rest; adding nodes does not spread those writes.',
    consequences:
        '- One shard throttles ingestion while nominal cluster capacity remains underused.\n- Hotspot-driven tail latency and scaling expenses grow despite apparently balanced total data volume.',
    detection:
        '- Inspect shard/key definitions and write distribution: does the leading partition field increase with ingestion time while most inserts target the newest range?\n- Compare per-partition write rates and resource saturation under representative traffic; demonstrate that the hot partition, rather than the whole cluster, is the bottleneck.\n- Distinguish write locality from a defect: an ordered range index may be a deliberate trade-off to support required efficient range scans.',
    remediation:
        '- Use a more distributed leading component such as tenant/sensor/producer or a suitable hash prefix when the access pattern allows it.\n- Preserve required range-query access through secondary indexes or bounded parallel reads; measure write spread and read amplification after migration.',
    exceptions:
        '- Small workloads, bounded current-range traffic and deliberate time-ordered storage may justify monotonic leading keys.\n- Sharding frameworks that automatically split and relocate the active range sufficiently may already meet the workload.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
