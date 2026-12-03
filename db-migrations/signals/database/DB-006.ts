import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-006.md; historical label DB-006 is not a database key. */
const signal = {
    slug: 'database-unprotected-read-modify-write-sequence',
    name: 'Unprotected Read-Modify-Write Sequence',
    summary:
        'Concurrent requests can invalidate a read-based write decision because the full operation lacks required concurrency control.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Two actors read the same mutable value, compute updates independently, then write without a version check, locking, serializable execution or an atomic database operation. The same race occurs when allocating an identifier with MAX(id) + 1 or relying on a parent-existence check that a concurrent writer can invalidate before the dependent write.',
    consequences:
        '- Lost updates, violated counters/inventory invariants, conflicting generated IDs or inconsistent business state.',
    detection:
        '- Inspect first-unused-key allocation as well as MAX(id)+1; both can race. SQLA-023 covers reassignment of identity even when allocation is serialized.\n- Trace the full logical transaction under at least two concurrent callers, including any ORM implicit transactions.\n- Check WHERE predicates, version columns, locking strategy, isolation semantics and uniqueness constraints; reproduce lost-update or check-then-write interleavings.\n- Raise a finding only if concurrent access is allowed and no external serialization or conflict prevention exists.',
    remediation:
        '- Prefer atomic database updates where suitable; otherwise use optimistic compare-and-swap/version checks, appropriate locks or transaction isolation with retry behavior.\n\n- Use database-native identity/sequence generation or another concurrency-safe allocator for unique identifiers. Where referential integrity is the actual invariant, enforce it with a foreign key or an appropriate equivalent; SQLA-005 covers the structural issue. Avoid two reports for the same defect.',
    exceptions:
        '- Immutable records, single-writer systems or intentionally last-write-wins state may not require additional coordination.',
    supportingPublications: [
        'designing-data-intensive-applications',
        'postgresql-docs-current-explicit-locking-html',
        'sql-antipatterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
