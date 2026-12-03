import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-044.md; source ID TE-044. */
const signal = {
    slug: 'test-rollback-fails-to-enclose-persistent-writes',
    name: 'Test Rollback Fails to Enclose Persistent Writes',
    summary:
        'Tests rely on rolling back an outer test transaction even though the SUT can commit or write through a separate transaction boundary.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'database'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A database test opens a transaction to create a fixture and exercise the system under test (SUT), then relies on a rollback to restore the original state. However, the SUT or test fixture code can use a separate connection, commit its own transaction, run a stored procedure that commits, or execute database operations that implicitly commit. These writes are outside the rollback boundary while the test assumes they are safely discarded.\n\nThe design mistake is **relying on rollback isolation without verifying transaction ownership**. It differs from the mere use of Transaction Rollback Teardown, which is an appropriate pattern when every relevant write really participates in the same rollbackable transaction.',
    consequences:
        '- A green test can leave durable records, sequence changes or other side effects that corrupt subsequent test runs.\n- Tests may falsely assume their changes are invisible to other workers while out-of-transaction effects are committed.\n- A test may verify behavior inside an uncommitted transaction without exercising the real production commit, trigger or post-commit lifecycle.',
    detection:
        'Follow the actual transaction and connection ownership from setup through the SUT, stored routines, asynchronous workers and teardown. Determine whether consequential writes participate in the caller-owned rollback, commit independently or use engine-specific operations that do not roll back. After rollback, query from a fresh connection to an isolated test database and check for retained effects.\n\nDo not assume all database stored procedures can commit: inspect the selected engine and context. Distinguish TE-033 (cleanup fails to execute), TE-034 (destructive cleanup scope) and SQLA-025 (missing database-contract tests), and report one principal cause where appropriate.',
    remediation:
        'For rollback-isolated tests, ensure fixture creation and the SUT share the intended caller-owned transaction without independently committing. Exercise production commit/rollback control separately where that behavior matters. If independent commits or nontransactional effects are part of the contract, use a disposable database or run-owned resources with reliable cleanup instead of relying on outer rollback. Verify isolation from a fresh connection.',
    exceptions:
        'Real commit, recovery, outbox, stored-procedure and concurrency tests may intentionally exercise independent transactions; they are not faulty merely because rollback cannot undo those effects. An isolated database discarded reliably after each suite can supply safe cleanup without test-level rollback. Database transaction semantics and implicit commit rules vary, so determine behavior for the actual engine and configuration rather than assuming a universal rule.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
