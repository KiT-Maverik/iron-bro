import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-013.md. Historical DB-013 is not a database key. */
const signal = {
    slug: 'database-row-by-row-bulk-modification-instead-of-set-based-update',
    name: 'Row-By-Row Bulk Modification Instead of Set-Based Update',
    summary:
        'A large uniform update loads records and persists them individually even though a guarded set-based operation is appropriate.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A batch operation queries many entities into memory and iterates through each to apply the same database-expressible predicate and modification; it incurs avoidable materialization and write overhead.',
    consequences:
        '- More database round trips, tracker allocations and high latency for large collections.\n- Lock durations and partial-progress handling can become unnecessarily complex.',
    detection:
        'Identify a batch update path where every selected record undergoes the same database-expressible transformation. Trace ORM materialization and generated SQL: count SELECT and UPDATE statements as affected-row count grows and record the update time, transaction scope and memory cost at realistic cardinalities. Then examine callbacks, audit hooks, domain validation, authorization, optimistic-concurrency/version checks and per-item events that are currently executed in the loop. Verify whether a parameterized set-based update can preserve those semantics, including the exact target predicate and handling of zero affected rows; compare under a concurrency case where records change between read and write. Report a performance or correctness risk only when a set-based alternative is valid for this operation and measured or well-grounded scaling impact is material.',
    remediation:
        'If rules are uniform and database-expressible, replace per-row round trips with a parameterized `UPDATE ... WHERE ...` or appropriate database bulk operation, with a narrowly reviewed predicate, transaction boundary and affected-row checks. Preserve authorization, invariants, audit events, outbox semantics, and optimistic concurrency through explicit database constraints, a version predicate, or a documented alternative when ORM hooks are bypassed. For very large changes, choose bounded, restartable batches where one giant transaction would create unacceptable locks or replication lag. Test before-and-after target row sets, the final values, failure rollback and concurrent writers; measure queries and latency rather than assuming a bulk update is always faster.',
    exceptions:
        'Entity-by-entity processing remains justified when each record requires meaningful distinct validation, state transitions, transactional event handling or external side effects that cannot be preserved by a set-based query. A tightly bounded low-volume update may be simpler as a loop. Never sacrifice per-record security or auditing solely to reduce statement count.',
    supportingPublications: ['learn-microsoft-en-us-ef-core-performance-efficient-updating'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-microsoft'] as const satisfies readonly SignalSetSlug[];
export default signal;
