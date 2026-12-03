import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed signal from signals/sql-antipatterns/SQLA-011.md; identity assigned by PostgreSQL on import. */
const signal = {
    slug: 'external-persistent-objects-without-coordinated-lifecycle',
    name: 'External Persistent Objects Without Coordinated Lifecycle',
    summary:
        'Database rows reference external files or objects without preserving required consistency, recoverability and access semantics across both stores.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The database is treated as the complete durable state even though its records point to independently managed files or objects. Changes to metadata and content have separate commit, retention, deletion, backup and authorization mechanisms; a database transaction does not automatically govern the external object.',
    consequences:
        'A failed transaction or concurrent reader may observe a missing or prematurely replaced object. Unreferenced objects can accumulate, a restore can recover references but not corresponding content, and database privileges alone do not protect external bytes.',
    detection:
        'Trace create, replace, delete, rollback and recovery paths for objects referenced by durable rows. Check behavior when either write fails, and when a reader or backup runs between writes. Inspect object retention, garbage collection, reference validation, restore manifests and access policy; confirm an unmet requirement or demonstrated failure. Do not flag external storage from a path or URL column alone.',
    remediation:
        "For suitably sized assets and transaction-heavy workloads consider database BLOBs or a database-supported managed large-object mechanism. For external storage, use immutable object identities/versioning, publish references only after successful durable upload, defer destructive deletion until no retained reference needs the object, and implement idempotent cleanup or reconciliation. Coordinate backup/restore and test failure windows and authorization; these are engineering extensions of the book's lifecycle reasoning, not claims that the two stores share an ACID transaction.",
    exceptions:
        'Large media, CDN delivery, independent editing, or operational cost can favor external object storage. Public or regenerable assets may not require strict rollback or point-in-time restoration. Judge against actual durability, recovery and access contracts; do not mandate BLOB storage.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
