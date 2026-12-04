import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-025.md; source-only identifier not persisted. */
const signal = {
    slug: 'database-owned-behavior-lacks-executable-contract-verification',
    name: 'Database-Owned Behavior Lacks Executable Contract Verification',
    summary:
        'Application tests substitute or bypass the database behaviors that actually enforce important persistence invariants.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Significant constraints, triggers, stored routines, views or ORM-generated query semantics are not exercised against a compatible database engine, even though correctness depends on them. Tests that mock the data-access layer cannot establish those contracts.',
    consequences:
        'Database-specific regressions, missing constraints, invalid cascade effects or incorrect routine outputs may survive a green application test suite.',
    detection:
        "Identify meaningful rules owned by the database: constraints, triggers, stored routines, cascades, views, vendor-specific query behavior or transaction semantics. Trace which actual-engine tests execute the versioned schema and assert those rules with both accepted and rejected representative inputs. Check whether tests exercise the relevant production engine/configuration rather than only a fake or mocked repository.\n\nA fake is appropriate for storage-independent domain logic; the finding requires an important database-owned guarantee with **no adequate compatible-engine verification**. For a specific omitted invalid input handled in application code, TE-017 may be narrower. For rollback isolation problems, use TE-044, and do not count the same missing contract as multiple findings.\n\n**Incompatible database substitute (Khorikov, Chs. 8, 10):** Confirm which engine enforces the persistence contract in production and which engine the purported database-integration tests actually invoke. A memory-only fake or a different DBMS may omit, relax or reinterpret foreign keys, transaction isolation, SQL dialect, collations, generated values or ORM queries. Demonstrate a material contract difference rather than rejecting SQLite or in-memory operation by name alone. An in-memory instance of the same engine can be representative; a different engine can be appropriate for a truly engine-agnostic narrow adapter contract but cannot certify untested production-specific behavior. Retain quick fake-backed tests for application decisions and cover material persistence guarantees on a compatible real engine.\n\n**Database-refactoring regression gate (Ambler and Sadalage, Chs. 3–4):** Where a transition uses old/new columns plus synchronization triggers or views, test writes from both generations of consumers, migrated-value parity, constraint/default behavior and cleanup after retiring the old representation. Exercise the database-backed external access programs affected by a schema change, not just the new application path. Preproduction deployment tests should reflect the actual migration sequence; production smoke checks must avoid destructive side effects.\n\n**Database view regression (Ambler and Sadalage, Ch. 11):** For a reporting view that aggregates joins, test actual-engine results against representative multi-row child relations and expected grouping/filter contracts. The book provides an illustrative reporting view but does not explicitly warn about double-counting in its Figure 11.4; verifying the query's aggregate grain is independent editorial test guidance.",
    remediation:
        'Keep focused domain tests fast, but add a dedicated, reproducible compatible-engine suite for each material database contract. Use isolated schemas/migrations, check relevant valid and rejected mutations, and verify outcomes such as constraint errors, durable state and side effects. Test adapter mapping and integration at their genuine boundary; do not emulate full database semantics inside a fragile test double.',
    exceptions:
        'Simple storage adapters with adequate existing integration coverage do not need redundant tests. A test double can verify caller behavior but cannot by itself certify engine-specific behavior. TE-017 covers negative-path omissions; TE-020 covers shared test state; TE-012 covers excessive mocking generally.',
    supportingPublications: [
        'refactoring-databases',
        'unit-testing-principles-practices-patterns',
        'sql-antipatterns',
        'xunit-test-patterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'refactoring-databases',
    'sql-antipatterns',
    'unit-testing-principles-practices-patterns',
    'xunit-test-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
