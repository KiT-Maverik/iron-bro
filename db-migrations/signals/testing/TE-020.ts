import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-020.md; original ID TE-020. */
const signal = {
    slug: 'missing-test-isolation',
    name: 'Missing Test Isolation',
    summary: 'Tests depend on execution order, shared state, or effects of other tests.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Test cases rely on shared mutable state or their execution order. The test suite allows shared mutable module state, database rows, process environment, test doubles or external services to leak between otherwise independent test cases. An individual test's result depends on execution order or preceding fixture cleanup rather than only its own arrange/act/assert state. Tests that deliberately share an immutable expensive fixture are a different case.",
    consequences:
        '- Running a focused subset can produce different results from the full suite or become flaky under scheduling changes.\n- Shared agent workspaces, fixtures or caches can produce misleading evaluation score differences attributed to unrelated model changes.',
    detection:
        "Identify the mutable resource shared across cases or runs: global service registries, static overrides, filesystem paths, clocks, cache entries, fixture rows, databases or agent evaluation workspaces. Trace its owner, initialization, mutation and restoration on success, test failure and parallel execution. Check a representative case alone, after another case and with the intended runner concurrency to establish whether an earlier execution changes its result.\n\nDependency Lookup, global setters and text redefinition are legitimate test seams only when overrides are scoped and restored. A Delta Assertion against shared data does not prevent concurrent changes. For persistent fixtures, verify both per-test cleanup and per-run sandbox separation. For agent evaluations, control shared credentials, context caches and resource contention before attributing result differences to the model.\n\nReport an actual leak or credible scheduling hazard, not the mere presence of shared immutable data, a mock or a global variable. Use TE-033 when cleanup itself can be skipped, TE-034 when a destructive cleanup can affect another owner, and TE-044 when an allegedly rolled-back write commits outside the transaction.\n\nThe _Clean Code_ FIRST principles distinguish independence from other test cases and repeatability across intended environments. Confirm whether a failure comes from leaked test-owned state, ambient configuration, external service variability or a genuine product issue before recommending cross-test isolation. A reproducible, independently runnable focused check is stronger evidence than an arbitrary speed threshold.\n\n**Execution-isolation boundary (Khorikov, Chs. 2–3):** Can two tests influence each other's _execution_ through mutable static fields, shared databases or a reused fixture instance? A read-only remote service or a freshly instantiated in-memory collaborator is not shared merely because multiple production classes use it. A shared constructor or setup helper may create **maintenance coupling** when changing a default invalidates many tests, but that is not this signal if each test remains independently executable and deterministic. Investigate obscured fixture assumptions separately rather than misreporting them as shared-state leakage; small immutable constants and harmless universal setup are legitimate.\n\n**Database fixture lifecycle (Khorikov, Ch. 10):** Identify who owns a test database and whether previous-run records, parallel workers, identity sequences or destructive resets can change another test's assumptions. Verify isolated replay and the intended parallel configuration. A dedicated database instance, schema or run-scoped namespace is valid; a rollback-only strategy is insufficient if the SUT commits on its own connection (see the pending TE-044 record). Cleanup at the start of an isolated test may survive earlier interrupted runs, but never recommend broad DELETE/TRUNCATE against a shared, production or concurrently owned database. Preserve version-controlled reference rows and assert cleanup safety as part of any proposed reset.\n\n**Ambient mutable clock (Khorikov, §11.6):** Trace a static process-wide time provider whose implementation is reassigned for tests. Verify whether a parallel test or later case can observe another test's frozen clock, including across setup errors; then assess failure-safe restoration and time-zone/clock boundary cases. Prefer an explicit clock dependency at the application edge and pass a fixed timestamp as a value through the relevant domain operation when that makes semantics clear. Process-local immutable clocks, correctly scoped injected clocks and tests that intentionally verify real time are valid; report a concrete shared-state hazard rather than all global utilities as inherently faulty.\n\n**Larger-test hermeticity check (Software Engineering at Google, Chapter 14):** inspect whether an integration test uses shared live infrastructure, global tenants, durable data or out-of-process services that other tests or production traffic can mutate. Verify that those interactions can change the test's results despite an unchanged build, using isolated reruns or state snapshots where safe. Reusing a process or shared fixture is not automatically wrong when namespace, data and cleanup guarantees isolate scenarios. Balance hermeticity against production fidelity; do not replace every real integration with a fake merely to eliminate test infrastructure.",
    remediation:
        'Give mutable fixtures explicit test/run ownership, reset or restore global substitutions in failure-safe cleanup, and prevent overlapping overrides where concurrency would interfere. Use independently owned database schemas, namespaces or resources for concurrent runners; immutable shared fixtures may remain shared. Prefer narrow injection to process-wide patching when practical, but preserve well-controlled legacy seams. Verify each affected test alone, in varied order and under its intended parallel setting, including post-failure recovery.\n\nAfter an isolation fix, rerun the case alone, after its suspected predecessor and under the intended parallel configuration; verify both the original false failure and any ambient-state difference are controlled.',
    exceptions:
        'Shared read-only immutable fixtures are normally safe. A test-scoped override that reliably restores the original value, including on failure, and cannot interfere with concurrent tests is not an isolation defect. Do not infer test-order dependence solely from the use of a mock, static setter or global fixture; confirm leaked effects or a supported execution risk.',
    supportingPublications: [
        'software-engineering-at-google',
        'unit-testing-principles-practices-patterns',
        'xunit-test-patterns',
        'google-cloud-evaluate-agent-skills-context-window',
        'sql-antipatterns',
        'working-effectively-with-legacy-code',
        'clean-code-1e',
        'clean-code-2e',
        'the-clean-coder',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'unit-testing-principles-practices-patterns',
    'xunit-test-patterns',
    'company-google',
    'sql-antipatterns',
    'working-effectively-with-legacy-code',
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
] as const satisfies readonly SignalSetSlug[];
export default signal;
