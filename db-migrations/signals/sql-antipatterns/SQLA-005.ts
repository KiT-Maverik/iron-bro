import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/sql-antipatterns/SQLA-005.md; independently assigned editorial identity. */
const signal = {
    slug: 'unenforced-relational-referential-integrity',
    name: 'Unenforced Relational Referential Integrity',
    summary:
        'A relationship that requires valid parent records relies on application checks instead of an effective integrity mechanism.',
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
        'Tables contain logical foreign references but lack an enforced foreign key or equivalent integrity mechanism despite requiring the parent to exist. Service-level existence checks, manual cascading deletes or cleanup jobs are expected to keep all writers consistent.',
    consequences:
        'Concurrent writes, direct SQL or overlooked mutation paths can introduce orphans. Reports become unreliable and repair may be impossible when the correct parent is unknown.',
    detection:
        'Compare ORM relationships, migrations and deployed constraints; check enforcement status, parent key and delete/update semantics. Identify alternate writers and concurrent insert/delete interleavings. Verify a prohibited orphan can be committed; distinguish intentional cross-store references and tolerated dangling historical identifiers.\n\nWhen a previously enforced foreign key is removed, investigate which alternative guarantee now prevents invalid parent references across all permitted writers and direct SQL. A desired performance gain alone does not prove that weakening the invariant is safe.',
    remediation:
        'Add appropriately scoped foreign keys where supported, selecting RESTRICT, CASCADE, SET NULL or another supported policy from domain lifecycle requirements. Audit and reconcile existing orphans before validation; index relevant columns where workload warrants it. If enforcement must be external, document and test its atomicity and reconciliation guarantees.',
    exceptions:
        'SQLA-007 covers type-discriminated references to multiple tables, where target identity and exclusivity need specialized checks. Avoid reporting both for the same missing integrity mechanism.\n\nCross-service/store references, deliberately weak historical references and constrained platforms may require explicit alternative policies. A nullable relationship is not a violation when null is legitimate. Do not add destructive cascading behavior by default.',
    supportingPublications: ['designing-data-intensive-applications', 'refactoring-databases', 'sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'refactoring-databases',
    'sql-antipatterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
