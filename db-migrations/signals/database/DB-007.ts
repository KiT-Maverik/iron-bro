import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-007.md; historical label DB-007 is not a database key. */
const signal = {
    slug: 'database-long-lived-transaction-holding-contended-locks',
    name: 'Long-Lived Transaction Holding Contended Locks',
    summary: 'A transaction holds locks across avoidable slow operations on a contended request path.',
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
        "Database locks remain held while code performs unrelated network I/O, user interaction, long computation or large sequential work. The transaction's critical section exceeds what its invariants require.",
    consequences:
        '- Lock queues and deadlocks can reduce throughput and magnify tail latency.\n- A single stalled call may block unrelated database operations.',
    detection:
        "Inspect each affected transaction's start, read/write sequence, external I/O, commit and rollback boundaries. Trace the SQL and lock modes actually taken; in PostgreSQL correlate transaction age, `pg_stat_activity`, lock-wait/blocker relationships, wait events, blocked-statement times and deadlock reports with representative concurrent load. Reproduce a slow dependency while a second transaction updates the same business row, then confirm that the first transaction holds the relevant lock and that the resulting wait violates an operational latency or throughput requirement. Compare a version with the unrelated work moved outside the transaction, including failure and retry cases. Do not treat a long read-only transaction or a long transaction with no contended locks as proof; isolation requirements, MVCC snapshot retention, serializable validation and legitimate invariant protection must be considered separately.",
    remediation:
        'Shorten only the avoidable portion of the transaction: precompute immutable inputs and perform independent network calls before acquiring contended locks, or perform follow-up effects after commit. Do not move validation that must be atomic with the write outside the transaction without replacing its protection. For external notifications, use a transactional outbox or another explicit delivery/retry mechanism rather than pretending the DB commit and remote action are atomic. Where a long critical section is justified, consider smaller update batches, documented lock ordering, bounded statement/lock timeouts and appropriate retry policy. Validate under concurrent contention that invariants still hold, no duplicate external effect occurs, and lock wait/tail latency improve on representative workloads.',
    exceptions:
        'Correctness-critical multi-row invariants, strict isolation and deliberately serialized administrative work can require longer critical sections. A measured long transaction is not actionable when its locks do not materially block other work, or when splitting it would introduce inconsistent writes, data loss or unrecoverable side effects. Prefer preserving verified correctness over a cosmetic transaction-duration reduction.',
    supportingPublications: ['postgresql-docs-current-explicit-locking-html'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
