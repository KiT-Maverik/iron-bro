import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'transactional-retry-replays-only-a-failed-step',
    name: 'Transactional Retry Replays Only a Failed Step',
    summary:
        'Retry logic repeats a single statement of a multi-step transaction without restarting the transaction-level unit of work after a conflict or abort.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `After a serialization conflict, deadlock or transaction abort, a client or ORM middleware automatically retries only the last database statement or dependent RPC while retaining a transaction context or intermediate decisions that were invalidated by the failure.`,
    consequences: `- The multi-step operation may use stale reads, skip required invariants or behave differently from one atomic transaction attempt.
- Retries can repeatedly fail on transaction-aborted connections or accidentally commit a partial workflow.`,
    detection: `- Identify the entire transaction boundary, retry middleware/SDK behavior and the database's isolation and error semantics. Reproduce a serialization failure, deadlock or abort between dependent statements and trace whether the code retries the full decision-making unit or only the failed query.
- Check that every retry begins in a valid fresh transaction where the database requires it, recomputes reads/decisions invalidated by the aborted attempt and verifies the final commit. For PostgreSQL, inspect handling of serialization errors such as SQLSTATE \`40001\`; its Repeatable Read/Serializable guidance explicitly requires retrying the whole transaction after a serialization failure.
- Inspect external side effects and retry budgets. Distinguish this from a transient failure before transactional work, an intentional savepoint recovery mechanism or a driver that transparently and correctly retries the complete unit.`,
    remediation: `- Retry the full logical transaction closure on a fresh transaction after known-retryable conflicts, recomputing dependent reads and decisions, with bounded attempts, deadline awareness and appropriate backoff.
- Ensure any irreversible external side effect is outside the replayable section or protected by durable idempotency/outbox coordination; abort cleanly on permanent errors rather than retrying them.
- Verify with fault-injection or concurrent integration tests that a conflicting attempt leaves no partial commit and a successful retry preserves the intended invariant.`,
    exceptions: `- Database-specific statement retries or recovery to a savepoint can be safe if that database actually permits continuing the transaction and earlier decisions remain valid.
- This signal does not require transaction-level retries for read-only operations without a retryable conflict or for naturally atomic single-statement operations.`,
    supportingPublications: [
        'designing-data-intensive-applications',
        'agent05-google-194-lieuu5',
        'agent05-www-current-transaction-iso-html-1yjfqop',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'company-google',
] as const satisfies readonly SignalSetSlug[];
export default signal;
