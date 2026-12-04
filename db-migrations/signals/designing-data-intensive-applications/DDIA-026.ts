import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-026.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-uncoordinated-dual-writes-diverge-across-primary-and-derived-stores',
    name: 'Uncoordinated Dual Writes Diverge Across Primary and Derived Stores',
    summary:
        'Concurrent or partially failing application-managed writes to a database and derived index or cache can leave contradictory durable states without a reliable ordering and recovery contract.',
    source: 'ai',
    category: 'RLB',
    areas: ['database', 'data-pipelines'],
    problem:
        'Application code updates a system-of-record database and separately writes the same logical change to a search index, cache, analytics store or other derived representation. When these writes lack a shared ordering/version guard and a durable propagation/retry mechanism, concurrent requests can apply in opposite orders across stores; a crash after the first commit can leave an update permanently missing in the second.',
    consequences:
        '- Search results and secondary representations can disagree with committed source-of-truth state even when every individual call succeeded.\n- An interrupted request may leave a partial update that later retries cannot distinguish or repair.',
    detection:
        "- Trace the authoritative mutation route and every dependent write, including transactions, version numbers, retry outbox, CDC, ordered logs and reconciliation jobs.\n- Reproduce the book's Figure 11-4 interleaving: two writes to the same entity reach source and derived stores in opposite orders. Also fail between successive writes and inspect durable repair.\n- Verify whether a derived store already consumes the authority's committed changelog or enforces monotonic versions. Do not classify intentional, bounded eventual lag as permanent divergence.\n- Distinguish this from AR-015 (independent ownership of the same fact), DB-014 (one database business invariant) and BE-010 (out-of-order events at a consumer). Report the concrete cross-store propagation defect only once.",
    remediation:
        '- Derive downstream changes from the committed source-of-truth log using CDC, a transactional outbox or an equivalent durable handoff. An outbox makes the source mutation and message record atomic, but **does not by itself guarantee per-entity delivery order** when multiple publishers/workers race.\n- Preserve source transaction or per-entity versions through publication, enforce version-aware/idempotent application in derived stores, and design replay/reconciliation for missed or reordered changes.\n- Test concurrent updates arriving in reverse order and crashes before and after the source commit and downstream application; verify convergence within the documented freshness and recovery budget.',
    exceptions:
        '- Derived data may intentionally be eventually consistent; bounded lag with reliable propagation and reconciliation is not a defect.\n- Strongly coordinated multi-store transactions or reliable source-of-truth event streaming can already provide the required guarantees.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
