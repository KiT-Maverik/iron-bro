import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-024.md; database identity is allocated on import. */
const signal = {
    slug: 'regression-test-covers-only-the-known-bug-input',
    name: 'Regression Test Covers Only the Known Bug Input',
    summary:
        'A bug fix validates only its original reproducer while leaving closely related inputs and the same failure mechanism untested.',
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
        'After a real bug is corrected, the regression check exercises only the exact example that triggered the report, even though adjacent cases share the same faulty branch, data invariant or boundary condition and may fail for the same reason. The source encourages testing thoroughly around discovered defects. The finding requires **specific related cases supported by the failure mechanism**, not an unlimited mandate to test every path in the function.',
    consequences:
        '- A partial patch can make the original reproducer pass while preserving the underlying bug.\n- Equivalent errors can recur through different input shapes, units, state transitions or callers.\n- Future refactoring may inadvertently reintroduce the bug through a neighboring code path.',
    detection:
        "Inspect the reported failure, its root cause and the intended invariant repaired by the change. Identify nearby values, alternate formats, entrypoints, state transitions or related branches that exercise the same mechanism. Compare the fix's tests with that set and determine whether existing tests or type constraints already protect those paths. Confirm a meaningful uncovered sibling case; mere proximity in a file is insufficient. Distinguish from CC-006 (an actual or plausible boundary behavior issue) and CC-023 (general high-risk behavior left unprotected).",
    remediation:
        'Add a focused set of parameterized, table-driven, property-based or otherwise maintainable regression cases that cover the common root cause and important neighbors. Test both successful and failure outcomes where relevant, preserve the original reproducer, and ensure the new cases would detect a partial fix. Avoid writing redundant tests whose assertions add no new guarantee.',
    exceptions:
        'A highly localized error with a narrow validated domain, a proven complete fix backed by a strong invariant, or an existing broader regression suite may need only the single reproducer. Broaden tests proportionately to the credible defect family, not to arbitrary exhaustive combinatorics.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
