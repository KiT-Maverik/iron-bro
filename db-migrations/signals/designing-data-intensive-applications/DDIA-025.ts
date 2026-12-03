import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-025.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-map-side-join-assumes-incompatible-partitioning-or-sort-order',
    name: 'Map-Side Join Assumes Incompatible Partitioning or Sort Order',
    summary:
        'A distributed map-side join skips repartitioning or sorting even though its inputs do not share the layout conditions required for a correct local join.',
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'database'],
    problem:
        'A batch pipeline chooses a partition-local hash join or streaming merge join based on assumed input partition counts, hash functions, keys and sort order. When upstream datasets are generated under different layouts, related records are processed on different workers or rows are merged out of order, and some joins silently miss matches.',
    consequences:
        '- Derived datasets contain missing or duplicated matches without an obvious failed task.\n- A performance optimization that avoids shuffle/sort produces incorrect business output after an upstream layout change.',
    detection:
        '- Inspect plan choice, metadata catalog, upstream partitioner definitions, hash/seed/key encoding, partition counts and within-partition sorting contracts.\n- Inject records with matching join keys that would fall into different partitions or out-of-order segments; compare against a correct repartitioned join.\n- Check whether the engine validates layout metadata and automatically falls back to an ordinary shuffle/merge join; the mere use of map-side join is not a defect.',
    remediation:
        '- Enforce compatible layout metadata and validation at job boundaries, or let the engine repartition/sort before applying the join.\n- Add join equivalence tests with adversarial input layouts and preserve explicit input version/partition contracts.',
    exceptions:
        '- Broadcast joins do not require matching partitioners when the smaller input is fully available to each worker.\n- A planner that verifies physical layout compatibility can safely use this optimization.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
