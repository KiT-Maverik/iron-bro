import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-014.md. Historical DB-014 is not a database key. */
const signal = {
    slug: 'database-non-atomic-persistence-of-a-single-business-invariant',
    name: 'Non-Atomic Persistence of a Single Business Invariant',
    summary:
        'A business operation persists mutually dependent database changes in separately committing transactions, allowing a partial durable state if a later write fails.',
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
        "One business operation must preserve a consistency invariant across two or more database mutations, but each write commits independently. A failure after the first successful write can leave a durable state that the application itself regards as invalid. For example, updating an employee count and changing the corresponding user's status in separate transactions permits those facts to disagree if the second update fails.\n\nThe problem is **missing atomicity for an actual all-or-nothing invariant**, not the mere presence of multiple repository calls or separate read transactions.",
    consequences:
        '- Partial durable updates can corrupt business invariants despite a request reporting failure.\n- Retries can compound a partially committed outcome, and later operations may observe inconsistent data.\n- Tests that exercise only the happy path or mock persistence can fail to detect partial-commit behavior.',
    detection:
        '**Transaction granularity (van Deursen & Seemann, Ch. 10):** A single business command may call several repositories, so adding a transaction around each repository method still permits partial persistence of an all-or-nothing business invariant. Trace whether a transaction aspect, unit of work or surrounding scope actually encompasses **the full operation and any required audit write**. Verify that an outer scope commits only after all required changes succeed, and that cleanup/retry semantics do not accidentally commit a partial result. Do not demand one transaction around independent reads or operations that deliberately allow partial outcomes.\n\n1. Identify a business operation that changes multiple interdependent database facts. Establish the invariant that must hold when the operation finishes or fails.\n2. Trace transaction, connection and unit-of-work ownership across repository methods and any ORM auto-save behavior. Determine whether each mutation commits before the whole operation is known to have succeeded.\n3. Simulate or reason through a failure after the first write but before the final one (constraint rejection, connection loss or thrown exception). Confirm whether the first write survives and violates the contract.\n4. Check for an enclosing transaction, database atomic statement, valid compensating mechanism, eventual-consistency contract or other safeguard before reporting.\n\n**Catalog distinction:** DB-006 concerns concurrency-driven check/read-modify-write races; this signal can fail with a _single_ caller and no concurrent writer. AR-030 concerns splitting an atomic operation across asynchronous/distributed components; use that signal when one local ACID transaction is unavailable because the affected state is distributed. TE-044 concerns invalid rollback assumptions _in tests_, not the production invariant itself.',
    remediation:
        'Enclose dependent writes in one correctly scoped database transaction or unit of work when the engine and architecture support it. Keep repository operations enlisted in the same transaction and commit only after all required updates succeed; handle rollback on failure. Validate the invariant and use a fault-injection integration test that fails between writes, then checks the final durable state using a new connection.\n\nWhere the operation legitimately spans independent stores or systems, specify compensating/reconciliation semantics and observable intermediate states instead of pretending a single local transaction covers them. Preserve transaction-level concurrency controls where needed; atomicity alone does not prevent every lost update.',
    exceptions:
        'Separate commits are valid when updates are genuinely independent or partial completion is an intentional, recoverable business outcome. Some workflows use eventual consistency and explicitly designed sagas or reconciliation; a local atomic transaction may be impossible or inappropriate. Read-only queries need not share the write transaction unless their consistency requirements demand it. Do not infer a defect from multiple method calls without tracing their actual transaction boundary.',
    supportingPublications: [
        'designing-data-intensive-applications',
        'unit-testing-principles-practices-patterns',
        'dependency-injection-principles-practices-patterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
    'designing-data-intensive-applications',
    'unit-testing-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
