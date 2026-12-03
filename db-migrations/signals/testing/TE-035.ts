import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-035.md; source ID TE-035. */
const signal = {
    slug: 'complex-test-assertion-helper-is-not-verified',
    name: 'Complex Test Assertion Helper Is Not Verified',
    summary:
        'A custom assertion or test-data interpreter contains consequential branching or comparison logic without evidence it rejects incorrect outcomes.',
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
        'A custom assertion, verification helper or data-driven test interpreter implements nontrivial logic for comparing complex structures, filtering differences or matching expected events, yet its failure behavior has not been verified. A mistake in this test infrastructure can make many dependent tests pass even when the SUT violates their purported contract.',
    consequences:
        '- A shared helper can systematically produce false passes across an entire test suite.\n- Refactoring one assertion utility can weaken many unrelated tests without an obvious test failure.\n- Conditional branches in custom verification code can conceal missing, duplicate or unexpected results.',
    detection:
        "Locate custom assertions, matchers or data-driven test interpreters with **consequential loops, branches, normalization or domain-specific comparisons**. Identify exactly what the helper promises to check, then verify that deliberately wrong expected/actual values, missing or duplicate items and malformed case descriptions fail when the contract requires rejection.\n\nInspect dedicated helper tests or a representative negative-control use. The signal requires a plausible _false-pass_ risk in shared verification code; a trivial wrapper around an established matcher does not need separate tests. TE-027 concerns assertions skipped by a test method's control flow; TE-037 concerns an expected-value oracle that duplicates the production algorithm.",
    remediation:
        'Keep shared comparison logic as small and legible as practical; prefer framework assertions for standard semantics. Add focused positive and negative controls for nontrivial assertion helpers, checking both rejection and diagnostic messages. Explicitly reject unsupported or malformed data-driven cases rather than silently ignoring them. Avoid repetitive tests of straightforward delegation solely for line coverage.',
    exceptions:
        'Straightforward delegation to trusted built-in matchers, declarative schema checks or a small helper with obvious semantics may be sufficiently low risk without separate tests. Risk is based on consequential logic, not a rule that all test utilities must be tested.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
