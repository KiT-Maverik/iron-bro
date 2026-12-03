import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-007.md; historical label DB-007 is not a database key. */
const signal = {
    slug: "database-long-lived-transaction-holding-contended-locks",
    name: "Long-Lived Transaction Holding Contended Locks",
    summary: "A transaction holds locks across avoidable slow operations on a contended request path.",
    source: "ai",
    category: SignalCategoryCode.RLB,
    areas: ['database'],
    architectureStyles: [],
    languages: [], frameworks: [], runtimes: [], ecosystems: [],
    tools: [], agentEnvironments: [],
    problem: "Database locks remain held while code performs unrelated network I/O, user interaction, long computation or large sequential work. The transaction's critical section exceeds what its invariants require.",
    consequences: "- Lock queues and deadlocks can reduce throughput and magnify tail latency.\n- A single stalled call may block unrelated database operations.",
    detection: "- Trace transaction start/commit/rollback and the operations performed before release; inspect lock wait metrics and active transactions.\n- Verify whether external operations run while the database transaction is open, and whether the locked rows/tables are contended.\n- Do not infer harmful lock contention from transaction duration alone; consider isolation requirements.",
    remediation: "- Shorten the critical section and move unrelated work outside it; use explicit coordination or outbox patterns when external side effects must be orchestrated.",
    exceptions: "- Some invariants require locks across complex computations; correctness can outweigh throughput and must be preserved.",
    supportingPublications: ["postgresql-docs-current-explicit-locking-html"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
