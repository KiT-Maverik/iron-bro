import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-029.md; source ID TE-029. */
const signal = {
    slug: 'test-only-control-paths-in-production-code',
    name: 'Test-Only Control Paths in Production Code',
    summary:
        'Production code ships branches or bypasses that exist only to make tests pass, so tests may exercise behavior that production never uses.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The system under test contains test-mode flags, hard-coded fixture behavior, bypassed validation or test-specific conditional branches that can also execute in a deployed artifact. Such instrumentation may change the behavior being verified and expand the production failure or attack surface.',
    consequences:
        '- Tests can succeed against behavior that differs from the deployed system.\n- Accidental activation of a test branch can bypass real side effects or change security and business rules.\n- Production modules acquire testing dependencies and unrelated control-flow complexity.',
    detection:
        'Inspect production entry points, build flags and shipped artifacts for **test-mode branches, bypasses, hardcoded fixture responses or publicly exposed methods labelled “for tests only.”** Determine whether the hook alters actual business/security behavior, is reachable in a deployed build, or makes tests exercise a path different from normal production operation.\n\nChapter 26 treats **Test Hook** as a _last-resort legacy transition_ where injection or lookup is unavailable; compile-time removal or a safely constrained test-only build may make it legitimate. A Test-Specific Subclass defined in test code is not itself production contamination. Distinguish TE-038 (production imports test-only modules), TE-040 (production equality changed for assertions) and LC-003 (opaque build-dependent substitution). Confirm a concrete production/test behavior or exposure risk before reporting.',
    remediation:
        'Prefer a cohesive module boundary, dependency injection or controlled dependency lookup so tests substitute external collaborators without altering domain behavior. Keep test-specific adapters, subclasses and fixtures outside shipped production code. When a transitional Test Hook remains, document its lifecycle and verify build-time exclusion or runtime inaccessibility; preserve representative checks of the genuine deployed path. Do not require removing an intentionally secured diagnostic or fault-injection facility when its production semantics have been reviewed.',
    exceptions:
        'Instrumented builds, fault-injection test environments, diagnostics or sanctioned test hooks can be appropriate when deliberately separated, disabled or excluded from released artifacts and when their limitations are explicit.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
