import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-046.md; source ID TE-046. */
const signal = {
    slug: 'database-integration-assertions-reuse-cached-persistence-context',
    name: 'Database Integration Assertions Reuse Cached Persistence Context',
    summary:
        'A database integration test verifies tracked or cached ORM objects from the arrange/act context instead of independently checking durable database state.',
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
        'A test that claims to verify persistence performs fixture setup, the business operation and subsequent assertions through the same stateful ORM context/session, identity map or unit of work. The assert phase can read tracked entities or pending in-memory changes instead of committed state visible to an independent database client. A passing test therefore may not verify that updates were actually flushed, committed or reconstructible from storage.',
    consequences:
        '- Uncommitted or improperly mapped state may satisfy assertions even when persistence failed.\n- Lazy change tracking and identity-map reuse can conceal a missing database write or a stale value.\n- The test environment does not reproduce ordinary production requests that create and dispose of their own persistence contexts.',
    detection:
        "1. Establish that the test claims to verify a durable write or externally visible database outcome, rather than a purely in-memory entity mutation.\n2. Trace ORM context/session and transaction lifetime across arrange, act and assert. Inspect whether the assertion calls `find`, `get`, repository queries or entity properties through the same first-level cache or tracked instance.\n3. Determine whether the asserted value came from a real database read **after the operation's intended flush/commit boundary**, or from an in-memory identity map. Re-query with a newly scoped context/connection where feasible; also trace any ambient or test-owned transaction. A fresh ORM context enlisted in the same uncommitted transaction can still observe writes that are not durable outside it.\n4. Report only when reuse can falsify the persistence guarantee. Read-only contexts with disabled tracking, explicit cache refresh, or integration checks that genuinely query persisted state can be correct.\n\n**Catalog distinction:** TE-020 concerns contamination _between tests_; this signal concerns a false-positive assertion _inside a single database test_. SQLA-025 concerns bypassing or misrepresenting database-owned contracts; TE-044 concerns an assumed rollback that does not encompass all writes. Avoid multiple findings if one underlying boundary error explains the evidence.",
    remediation:
        "Use independently scoped persistence contexts or equivalent cache-invalidating boundaries for fixture creation, SUT execution and verification. Ensure the operation under test follows its real flush/commit behavior, then query the expected state through a fresh context or connection **outside any uncommitted test-wide transaction** when the claim is durable persistence. A distinct session alone is not enough if the test's ambient transaction still exposes pending writes. Preserve focused in-memory tests for domain decisions; only a persistence test needs to prove durability. Include a representative failure scenario that would make an unpersisted update visible as a failure.",
    exceptions:
        'An integration test explicitly verifying in-memory ORM identity-map or change-tracking behavior may intentionally reuse the same context. Some transaction-aware database tests deliberately share a connection while using separate sessions or flushed/cleared state; inspect the actual cache and transaction semantics before flagging them. A fixed count of three transactions is not mandatory where equivalent independent verification is established, and a commit is not required when the test intentionally verifies transactional behavior before commit.',
    supportingPublications: ['unit-testing-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'unit-testing-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
