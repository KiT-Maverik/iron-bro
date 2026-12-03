import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-027.md; source ID TE-027. */
const signal = {
    slug: 'conditional-assertions-that-can-be-bypassed',
    name: 'Conditional Assertions That Can Be Bypassed',
    summary:
        'Branches or loops allow an automated test to succeed without executing the checks intended to verify its contract.',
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
        'Test assertions are placed behind conditions, data-dependent loops or early returns such that a test may finish successfully without checking its expected outcome. The issue is not syntax alone: a branch may be correct when every path explicitly verifies the intended condition.',
    consequences:
        '- The test may pass when an empty collection skips assertions or an unexpected branch silently does nothing.\n- Multiple paths make failures harder to localize and complicate regression coverage.',
    detection:
        'Trace all successful control-flow paths, including zero loop iterations, missing optional elements, early returns and branch fall-through. Identify the intended guarantee and ask whether any path can finish green without verifying it. For example, `items.forEach(assertItem)` proves nothing if the contract requires at least one item and an empty collection is possible.\n\nA branch that makes a valid assertion on each case, or an intentionally empty result, is not defective. Check the intended contract rather than flagging conditional syntax. If expected values reproduce the production decision tree, evaluate TE-037 instead.',
    remediation:
        'Assert required preconditions such as cardinality or presence before dependent checks. Make each intended branch prove its expected result, and fail explicitly on unexpected paths. Separate materially different scenarios into their own tests or individually reported parameterized rows. Exercise the zero-match and alternative-branch cases to verify that a false pass is no longer possible.',
    exceptions:
        'Conditional test logic is legitimate for intentionally optional features, capability detection or data-driven suites when skipped cases are explicit and documented; loops can validly verify all items after a cardinality assertion.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
