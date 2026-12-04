import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-032.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-stream-checkpoint-advances-input-position-without-recoverable-operator-state',
    name: 'Stream Checkpoint Advances Input Position Without Recoverable Operator State',
    summary:
        'A stateful consumer records a newer input offset than its durable operator state, so a crash restarts after events whose effects are absent from recovered state.',
    source: 'ai',
    category: 'RLB',
    areas: ['data-pipelines', 'backend'],
    problem:
        'A stateful stream operator tracks counters, join indexes, windows or derived aggregates locally. Its input offset or acknowledgement can be committed independently from the state snapshot or change log needed for recovery. If a crash happens after the offset advances but before state is durable, the restarted operator skips records that were consumed yet never incorporated into recovered state.',
    consequences:
        '- Recovered window totals, joins and materialized views omit data with no visible duplicate-delivery indication.\n- The system can claim successful processing even though its checkpoint state cannot reproduce the acknowledged input prefix.',
    detection:
        "- Trace the transaction/checkpoint barrier covering input offsets, operator state and state-store changelog. Examine restart offset resolution and snapshot durability.\n- Inject a crash between state mutation, durable checkpoint write and offset commit; compare recovered operator state with a clean replay of the acknowledged event prefix.\n- Do not conflate this with BE-009's duplicated **external side effect** or DDIA-027's missing **source log**. Determine whether framework-managed atomic checkpointing already ties state and offsets together.",
    remediation:
        '- Commit input position and recoverable operator state as one coordinated checkpoint or equivalent state-store transaction; ensure offsets cannot outrun durable state.\n- Where reprocessing is intentional, move offsets conservatively and use idempotent state updates with deterministic replay; test failover and rebalance recovery.',
    exceptions:
        '- Stateless consumers with no required local derived state need no state snapshot.\n- A stream framework that atomically checkpoints state and source offsets can already guarantee the needed recovery semantics.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
