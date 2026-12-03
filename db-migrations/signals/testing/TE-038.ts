import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-038.md; source ID TE-038. */
const signal = {
    slug: 'production-artifact-depends-on-test-only-modules',
    name: 'Production Artifact Depends on Test-Only Modules',
    summary:
        'Production source or its runtime build requires test helpers, fixtures or testing frameworks that should not be part of the shipped dependency graph.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A supported production build imports or links against test-only fixtures, assertions, mock implementations, test runners or test utility modules. Those dependencies are necessary only for verification, yet deleting test artifacts or excluding dev-only packages can break production compilation/startup or cause test infrastructure to be bundled into a released artifact.',
    consequences:
        '- Deployments may fail when test packages are excluded, and shipping test infrastructure can add size, runtime dependencies or attack surface.\n- Test-specific behavior may become reachable in production through accidental imports, registration or conditional execution.\n- The production dependency graph becomes harder to understand and may require unnecessary packages in constrained environments.',
    detection:
        'Trace production entry points through imports, generated artifacts, package manifests and runtime bundles. Look for test-only source directories, mock or fixture modules, assertion libraries and test runner packages reachable from non-test code. Confirm a material build or runtime dependency, shipped artifact inclusion, or requirement to install test-only packages to build production. Run or reason through a production-only build with test inputs excluded; distinguish a legitimate shared domain utility from a test fixture and a type-only import erased by the compiler from a shipped runtime dependency. TE-029 concerns executable test-mode _behavior_ in production, whereas this signal concerns the dependency or artifact boundary.',
    remediation:
        'Move legitimately shared domain types and general utilities into a production-owned module imported by both production and tests; keep mocks, fixtures and test frameworks on the test side of the dependency graph. Separate production and test build targets where the toolchain requires it. Verify a clean production-only build and inspect the final artifact to ensure no test-only dependency is included.',
    exceptions:
        'Intentionally shipped diagnostics, self-tests and verification endpoints can be legitimate when they are an explicit supported product feature with production security, lifecycle and footprint review. Merely colocating test files with implementation files is not a defect if the production artifact excludes them.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
