import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-008.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-quorum-read-write-settings-mistaken-for-linearizable-reads',
    name: 'Quorum Read-Write Settings Mistaken for Linearizable Reads',
    summary:
        'A correctness-sensitive code path assumes a simple replica quorum formula guarantees latest-value reads even though the datastore may return stale values under failover or concurrency.',
    source: 'ai',
    category: 'CRS',
    areas: ['database'],
    problem:
        'An application relies on values of N, R and W (sometimes R + W > N) as proof that every acknowledged write will be immediately visible to all later readers. Real leaderless stores can use sloppy quorums, hinted handoff, delayed read repair, concurrent writes or other behaviors that do not meet a linearizability contract.',
    consequences:
        '- Authorization, uniqueness or reservation decisions may run on stale data when they require a latest-value invariant.\n- Incident analysis may misclassify valid eventual-consistency outcomes as impossible because the application assumes an unpromised guarantee.',
    detection:
        '- Identify the precise business invariant and consistency guarantee required; inspect database/client settings for quorum type, per-request consistency, hinted handoff and conflict resolution.\n- Consult version-specific datastore guarantees and test stale reads during node loss, concurrent writes and recovery; a quorum inequality is not conclusive evidence either of safety or of failure.\n- Separate ordinary eventually consistent reads from correctness-critical decisions and verify existing transactional/conditional-write protections.',
    remediation:
        '- Use an API/storage mode with documented linearizable or transactional semantics for the invariant, or redesign the workflow around conditional writes, durable coordination and explicit reconciliation.\n- Document acceptable consistency/failure behaviors and test them under representative partitions/failures, not only steady state.',
    exceptions:
        '- Eventual-consistency workloads that tolerate stale observations do not need linearizable read contracts.\n- A datastore that _actually_ supplies the needed guarantee, with verified request settings and operations, need not be changed merely because it is replicated.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
