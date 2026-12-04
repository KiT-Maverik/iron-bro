import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-040.md; source ID TE-040. */
const signal = {
    slug: 'production-equality-semantics-are-distorted-for-tests',
    name: 'Production Equality Semantics Are Distorted for Tests',
    summary:
        "Application equality behavior is added or altered to satisfy test comparisons rather than the domain's legitimate equality contract.",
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
        "Production equals/equality logic is introduced or changed primarily so tests can use a general object-equality assertion or a mocking framework's comparison mechanism. This test-specific definition may ignore distinctions that matter to application callers or include incidental fields that make logically equivalent domain values appear different.",
    consequences:
        '- Domain operations using equality, identity, maps or sets can behave incorrectly or become sensitive to test-driven changes.\n- A future genuine equality requirement can conflict with a comparison rule encoded for unrelated tests.\n- Production implementation and API semantics become coupled to incidental test verification needs.',
    detection:
        "Inspect equality overrides and compare implementations in production entities or value objects. Identify their legitimate consumers and expected domain semantics, and inspect tests that motivated or depend on the equality behavior. Look for test-only fields or comparisons unrelated to domain identity, and use version history when available to confirm why equality was introduced. Demonstrate a credible conflict between the test's desired comparison and the production contract; do not infer pollution merely because tests call equals. Distinguish TE-036, which concerns a test relying on equality that fails to compare required fields. This signal concerns alteration of _production semantics_ to satisfy test-only needs.",
    remediation:
        "Retain or define application equality according to its actual domain/API contract. Move test-specific equivalence into dedicated assertions, comparators or expected-object representations that compare only the scenario's relevant fields. Verify important production consumers of equality after the refactor and ensure tests still fail on meaningful differences.",
    exceptions:
        'Value objects frequently need domain equality, and tests are legitimate clients of that same contract. A production equality method is not suspect when its semantics are intentionally required by the application and tests merely exercise them.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
