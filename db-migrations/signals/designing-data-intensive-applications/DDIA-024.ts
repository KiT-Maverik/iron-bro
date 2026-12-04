import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-024.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-skewed-grouping-key-serializes-distributed-batch-completion',
    name: 'Skewed Grouping Key Serializes Distributed Batch Completion',
    summary:
        "A distributed grouping or reduce stage sends a disproportionate share of records to one worker, making the job's completion time depend on that straggler.",
    source: 'ai',
    category: 'PRF',
    areas: ['data-pipelines'],
    problem:
        'A batch job partitions work by group or join key, assuming similar per-key cardinalities. A heavy hitter collects vastly more input than other reducers, and all downstream stages wait for the slowest reducer even if the cluster is mostly idle.',
    consequences:
        '- The wall-clock duration and memory pressure of the single reducer dominates an otherwise parallel job.\n- Backlogs can accumulate and repeated retries can keep failing on the same overloaded key.',
    detection:
        "- Inspect partitioner/reducer grouping keys and input key-frequency distribution at representative scale; compare per-task processed rows, bytes and run time.\n- Verify that poor parallelism is attributable to hot-key skew, not insufficient partitions, global I/O or an intentionally serialized operation.\n- Keep distinct from DDIA-013's interactive single-entity shard hotspot; the diagnostic surface here is offline reducer partitioning and stage completion.",
    remediation:
        '- Use heavy-hitter-aware partitioning, salted intermediate keys with a later aggregation, skew-aware joins or splitting of associative/commutative work as appropriate.\n- For relational joins, confirm that splitting a key retains all required matches and does not lose one-to-many multiplicity.',
    exceptions:
        '- Non-associative group logic or strict per-key ordering may constrain safe splitting.\n- Small data volumes or intentionally singular expensive groups may not justify a more complex repartitioning strategy.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
