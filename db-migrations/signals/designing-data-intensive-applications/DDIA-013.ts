import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-013.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-single-hot-entity-defeats-hash-based-shard-distribution',
    name: 'Single Hot Entity Defeats Hash-Based Shard Distribution',
    summary:
        'A highly active entity remains assigned to one shard because hashing the entity key cannot distribute requests that share the same value.',
    source: 'ai',
    category: 'PRF',
    areas: ['database', 'data-pipelines'],
    problem:
        'The system distributes many different entity keys by hashing but processes all read/write work for a disproportionately active entity through one logical key. Hashing distributes key identities, not activity for a single identity.',
    consequences:
        '- A single key/partition remains saturated while most nodes have spare capacity.\n- High-volume counters, activity feeds or popular-entity operations become serial bottlenecks.',
    detection:
        "- Identify per-key traffic skew and the partition/ownership key; observe whether one entity drives a dominant share of the saturated shard's operations.\n- Check whether sharded counters, read replicas, caches, per-entity admission or aggregation already spread the affected work. Inspect cost of merging distributed values and required atomicity.\n- Do not infer a hotspot from high follower count or an unusual entity alone; confirm the required operational load.",
    remediation:
        '- Where commutative updates and consistency requirements permit, partition a hot entity into bounded subkeys and aggregate on reads or asynchronously.\n- For read-heavy use, consider safe caching/replication; for strict single-record invariants, choose rate limiting, queueing or an appropriate coordinated write path rather than unsafe sharding.',
    exceptions:
        '- Strictly serialized state transitions may intentionally have one authority; splitting them can violate invariants.\n- If traffic per logical key is comfortably within capacity, extra key salting is wasted complexity.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
