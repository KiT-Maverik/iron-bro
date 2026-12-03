import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-013.md. Historical DB-013 is not a database key. */
const signal = {
    slug: "database-row-by-row-bulk-modification-instead-of-set-based-update",
    name: "Row-By-Row Bulk Modification Instead of Set-Based Update",
    summary: "A large uniform update loads records and persists them individually even though a guarded set-based operation is appropriate.",
    source: "ai",
    category: SignalCategoryCode.PRF,
    areas: ['database'],
    architectureStyles: [],
    languages: [], frameworks: [], runtimes: [], ecosystems: [],
    tools: [], agentEnvironments: [],
    problem: "A batch operation queries many entities into memory and iterates through each to apply the same database-expressible predicate and modification; it incurs avoidable materialization and write overhead.",
    consequences: "- More database round trips, tracker allocations and high latency for large collections.\n- Lock durations and partial-progress handling can become unnecessarily complex.",
    detection: "- Identify a bulk mutation whose logic is uniform across matching rows and compare query/update count to affected row cardinality.\n- Check for required per-record business rules, event hooks, concurrency checks and auditing that a set-based SQL update might bypass.\n- Raise only where the set-based alternative preserves observable semantics and the current approach has material impact.",
    remediation: "- Use parameterized set-based database operations with carefully scoped predicates and transactional semantics where appropriate.\n- Preserve invariants, audit hooks, optimistic concurrency and event emission through explicit alternatives when bypassing ORM tracking.",
    exceptions: "- Per-row validation, external side effects and bounded small updates can justify entity-by-entity processing.",
    supportingPublications: ["learn-microsoft-en-us-ef-core-performance-efficient-updating"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ["company-microsoft"] as const satisfies readonly SignalSetSlug[];
export default signal;
