import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-034.md; source ID TE-034. */
const signal = {
    slug: 'destructive-test-teardown-escapes-its-sandbox',
    name: 'Destructive Test Teardown Escapes Its Sandbox',
    summary:
        'Test cleanup can delete or reset shared, non-test or concurrently owned resources because its target scope is not demonstrably isolated.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'infrastructure'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A test teardown or suite reset uses a broad destructive operation—such as `TRUNCATE`, database reset, filesystem removal or cloud-resource deletion—without a dependable boundary that restricts it to resources owned by that test run. The same cleanup command may affect other parallel suites, developers or unrelated records when configuration points at a shared environment.',
    consequences:
        "- Parallel tests can remove each other's fixtures and cause misleading failures.\n- A misconfigured test environment can destroy non-test or operational data.\n- Teams may avoid running tests locally or in CI because the cleanup is dangerous.",
    detection:
        "Locate destructive cleanup in test hooks, scripts and suite resets (`TRUNCATE`, database drop/reset, recursive file removal or cloud-resource deletion). Resolve the actual target from configuration, connection URL, credentials and runtime arguments. Determine whether the database/schema/namespace/directory belongs exclusively to the test run, including when multiple workers run concurrently.\n\nRequire a credible path to deleting other owners' data, not just the presence of a destructive command. Inspect missing environment values and fallback defaults: can cleanup run without proving a disposable target? A whole-table truncation inside an exclusive ephemeral database can be correct. TE-033 concerns cleanup not executing, rather than cleanup targeting the wrong resources.",
    remediation:
        'Run broad reset only within a verified disposable per-run database/schema/namespace, with fail-closed target checks and appropriately restricted credentials. Otherwise delete only resources tagged or tracked as belonging to the run. Validate parallel-run isolation and intentionally misconfigured connection cases. Choose rollback only when the database and SUT transaction boundaries really support it (TE-044).',
    exceptions:
        'Whole-table truncation is efficient and appropriate in a dedicated database sandbox exclusively owned by the test runner. Intentional destructive resilience tests should run in explicitly isolated environments with separate permissions.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
