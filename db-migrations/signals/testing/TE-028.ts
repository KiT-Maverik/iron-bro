import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-028.md; source ID TE-028. */
const signal = {
    slug: 'uncontrolled-external-test-context',
    name: 'Uncontrolled External Test Context',
    summary:
        'Tests implicitly depend on wall-clock time, ambient state or live services that are not controlled by the test.',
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
        'A test expects deterministic results but obtains important inputs from uncontrolled external context: the real clock, timezone or locale, filesystem contents, live network services, shared database records or machine configuration. Identical source revisions can therefore behave differently across runs.',
    consequences:
        '- Regressions are obscured by intermittent failures or environment-specific passing results.\n- Agents cannot reproduce a failure locally or confidently isolate a production defect.',
    detection:
        "Trace the test's consequential inputs for uncontrolled **wall-clock time, timezone, locale, shared records, files, environment configuration, or live services**. Re-run or reason through the case across clean environments and different times. Verify whether the uncontrolled value can change the asserted result and whether the external system is _intentionally part_ of an integration contract.\n\nLook for fixed resource names/IDs that collide across runs, a file presumed to exist (**Resource Optimism**), or a baseline-dependent result checked with a **Delta Assertion** while concurrent writers can alter it. Chapter 27's Generated Values can avoid ID collisions, but cannot substitute for a defined expectation if different values activate different behavior.\n\nSelect the root cause: TE-020 for cross-test shared mutation, TE-033 for incomplete cleanup, TE-034 for out-of-sandbox deletion, or TE-043 for nonreplayable randomized test inputs. Do not issue the same underlying state-leak finding repeatedly.",
    remediation:
        'Control significant environmental inputs with deterministic clocks/configuration, explicitly provisioned external resources, run-owned data and isolated test infrastructure. Generate unique identifiers when necessary while preserving stable behavior-significant values. Use representative real-service integration tests when their interaction is the actual goal; prefer targeted test doubles for irrelevant live dependencies. If using before/after measurements, guarantee a stable observation boundary instead of relying on relative counts under concurrent writes.',
    exceptions:
        'End-to-end, contract and resilience tests may deliberately use real services or environmental variability; they need documented scope, controlled preconditions and suitable pass/fail tolerances rather than blanket mocking.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
