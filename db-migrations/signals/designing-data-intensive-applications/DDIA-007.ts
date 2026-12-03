import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-007.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-last-write-wins-resolution-silently-discards-concurrent-business-edits',
    name: 'Last-Write-Wins Resolution Silently Discards Concurrent Business Edits',
    summary:
        'Replicated writes rely on timestamp-based last-write-wins even where separate concurrent edits must both survive or be reported as conflicts.',
    source: 'ai',
    category: 'CRS',
    areas: ['database', 'data-pipelines'],
    problem:
        'Concurrent writes to the same logical item arrive through different leaders or replicas, and the conflict resolution layer retains only the maximum-timestamp value. If the domain requires independent updates to be preserved, merged or explicitly rejected, this strategy can lose a successfully acknowledged change without a conflict being surfaced.',
    consequences:
        '- Shopping-cart items, edits or counters disappear from durable state even though users received successful write acknowledgments.\n- Wall-clock skew and nondeterministic replay can make the surviving value depend on infrastructure details rather than business ordering.',
    detection:
        '- Identify effective merge policy on multi-writer paths, including database LWW defaults, field-level merges, timestamps and client-side reconciliation.\n- Construct concurrent updates with distinct business intent and reorder their arrivals; inspect whether both effects are retained or conflict notification is produced.\n- Check the domain semantics: for disposable cache entries or replaceable status snapshots, losing the losing write can be deliberate and acceptable.',
    remediation:
        '- For non-lossy data, use version-aware conditional updates, causal/version vectors, conflict surfacing or a domain-specific deterministic merge (e.g., commutative operations) as appropriate.\n- Specify which fields are truly replaceable and which require strong coordination or explicit resolution; test out-of-order and concurrent histories.',
    exceptions:
        '- LWW is legitimate for values explicitly defined as replaceable or when duplicate/lost concurrent writes are harmless.\n- A single-writer authority with proven serialization may remove the concurrent-write condition entirely; do not infer it from a replicated deployment alone.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
