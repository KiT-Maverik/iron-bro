import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-020.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-causal-event-order-is-inferred-from-unsynchronized-host-clocks',
    name: 'Causal Event Order Is Inferred from Unsynchronized Host Clocks',
    summary:
        'Distributed processes use timestamps from independent wall clocks to establish business-causal ordering, even though later events can carry smaller timestamps.',
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'backend'],
    problem:
        'An event or version generated on one host is assumed to be causally newer than another event solely because its wall-clock timestamp is greater. Independent clock offsets, corrections and network delays can reverse the timestamp order of operations that are known to depend on one another.',
    consequences:
        '- Downstream consumers may discard a causally later business transition or apply an earlier state last.\n- Causal dependencies, audit order and conflict resolution may diverge silently across nodes.',
    detection:
        '- Trace the source of order/version identifiers through event publication, reducers and conflict-resolution rules; identify whether correctness depends on ordering across independent clock domains.\n- Construct two causally dependent operations on nodes with small opposite clock offsets; verify whether the later operation is misclassified as older.\n- Distinguish this from DDIA-007 (lossy LWW merge of _concurrent values_) and BE-010 (an older event applied late). Report only one finding when the same concrete failure is entirely explained by one cause.',
    remediation:
        '- Use durable per-entity sequence/version numbers, a causality-aware clock, ordered log positions or appropriate coordination for operations whose ordering must be preserved.\n- Reserve wall-clock timestamps for display/approximate ordering unless a documented external bounded-clock protocol guarantees sufficient safety.',
    exceptions:
        '- Approximate chronological sorting of logs or feeds may deliberately tolerate skew.\n- An authoritative sequencer or proven clock-uncertainty protocol may meet the required ordering guarantee.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
