import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-017.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-cross-row-write-skew-breaks-a-predicate-based-invariant',
    name: 'Cross-Row Write Skew Breaks a Predicate-Based Invariant',
    summary:
        'Concurrent transactions each pass a check of shared state and update different rows, so snapshot isolation allows both to commit while violating a business invariant.',
    source: 'ai',
    category: 'CRS',
    areas: ['database', 'backend'],
    problem:
        'Two concurrent transactions read an invariant involving several records or a predicate, then write disjoint records. Both see a snapshot where their action is permitted and neither causes a direct write-write conflict, so each commits. The combined state violates the invariant (e.g., at least one on-call worker remains).',
    consequences:
        '- Availability, reservation or allocation guarantees can be violated without any lost-update conflict on an individual row.\n- Tests using sequential transactions may consistently pass although concurrent execution is unsafe.',
    detection:
        "- Identify check-then-write decisions dependent on counts, absence of matching rows, quotas or relationships across entities; draw a two-transaction interleaving with disjoint writes.\n- Determine actual isolation level, database constraints, predicate locking, serializable behavior and retries; run overlapping concurrent transactions and verify the post-commit invariant.\n- Distinguish from DB-006's direct read-modify-write/lost update and SQLA-003's unenforced single-table domain uniqueness; report the most specific root cause once.",
    remediation:
        '- Express the invariant at an authoritative enforcement boundary. Use a database UNIQUE/exclusion constraint when the rule can actually be represented by such a constraint; a UNIQUE constraint alone cannot enforce arbitrary predicates such as "at least one on-call worker remains." For ordinary missing uniqueness, prefer SQLA-003.\n- For cross-row or absence-based predicates, use verified serializable isolation with **whole-transaction retries**, lock a stable shared guard row, or materialize and atomically maintain the relevant contention boundary. Do not assume `SELECT FOR UPDATE` protects a row that does not exist or prevents phantom inserts.\n- If decisions span shards or replicas, verify that the chosen coordination protocol enforces the required invariant despite stale reads and competing writers. Test an overlapping two-transaction schedule that passes each local check but must not allow both commits; check retry and deadlock behavior.',
    exceptions:
        '- A single-writer coordinator, effective predicate locks or enforced constraints may already serialize conflicting decisions.\n- Eventual-consistency workflows may deliberately accept a temporary violation if reconciliation and business policy make it safe.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
