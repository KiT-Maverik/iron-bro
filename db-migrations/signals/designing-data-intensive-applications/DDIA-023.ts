import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-023.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-replayed-dataflow-stage-uses-non-deterministic-external-inputs',
    name: 'Replayed Dataflow Stage Uses Non-Deterministic External Inputs',
    summary:
        'A distributed recomputation task rereads mutable external state or uses uncontrolled randomness/time, so retrying the same logical input produces different intermediate results.',
    source: 'ai',
    category: 'RLB',
    areas: ['data-pipelines', 'tests'],
    problem:
        'A dataflow engine can retry or recompute a partition after a node failure. A stage that samples the clock, unordered iteration, unseeded randomness or a mutable remote database may generate a different result from the same source input, while downstream stages still contain results based on the prior attempt.',
    consequences:
        '- Replayed partitions disagree with previously published or cached intermediate state, invalidating joins and aggregations.\n- Fault recovery becomes dependent on implicit environment state, possibly requiring broad cascade restarts.',
    detection:
        '- Identify framework retry/recomputation semantics and stage code that reads mutable remote services, wall time, random generators or nonstable ordering.\n- Re-execute the exact same logical input/partition with altered external state or task schedule; compare output bytes and the downstream checkpoint/replay behavior.\n- Do not assume nondeterminism is inherently invalid: some pipelines allow approximate outputs or use versioned checkpoints that isolate retries.',
    remediation:
        '- Pin or snapshot external inputs per run, record stable dataset versions and use deterministic ordering and per-partition seeded randomness when required.\n- Where deterministic replay is impossible, checkpoint/commit stage results with consistency boundaries that prevent mixing incompatible attempts.',
    exceptions:
        '- Deliberate sampling, live streaming and speculative approximate workflows may accept nondeterministic output if their contract and replay policy account for it.\n- Framework-managed exactly-once state snapshots may safely handle some nondeterminism without requiring identical recomputation.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
