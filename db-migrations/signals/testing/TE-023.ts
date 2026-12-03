import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-023.md; original ID TE-023. */
const signal = {
    slug: 'repeatable-acceptance-regression-depends-on-an-unscalable-manual-gate',
    name: 'Repeatable Acceptance Regression Depends on an Unscalable Manual Gate',
    summary:
        'Important stable acceptance scenarios rely on repeated manual execution despite practical automation, causing delayed, partial or unreliable regression assurance.',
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
        'A recurring release or integration gate is a large manually executed checklist of deterministic business acceptance scenarios, even though the tested contracts could be checked through stable APIs or UI automation at proportionate cost. Each revision depends on people repeating the same steps, so checks are skipped, shortened or deferred as delivery pressure grows. Chapter 7 describes a costly periodic manual test operation that could not absorb budget reductions without losing checks (pp. 103–104). The issue is **material regression feedback cost or loss**, not the existence of manual QA.',
    consequences:
        "- Release confidence depends on staffing, memory, timing and selective execution rather than repeatable automated evidence.\n- Relevant regressions can survive because a costly suite is run infrequently or only partly.\n- Agents cannot invoke the project's acceptance criteria as a reliable test gate after making a change.",
    detection:
        'Inspect release checklists, QA runbooks, manual scenarios and CI jobs for a repeatedly executed acceptance contract. Identify specific high-value repeatable checks, their historical execution frequency, elapsed effort, skipped steps and defect escapes. Determine whether the expected outcomes are machine-checkable through a stable API, service test or robust UI harness, and compare maintenance costs to actual release risk. Check whether automated coverage already exercises the same accepted behavior. Do not flag **exploratory, accessibility, visual-judgment or usability** reviews, one-time investigations or genuinely nondeterministic approval steps. Distinguish **CC-034** (an automated check executes but needs manual interpretation) and **CC-023** (a particular critical behavior lacks effective protection); choose the primary demonstrated failure.',
    remediation:
        'Automate the most stable, consequential acceptance scenarios first, preferably via the lowest interface that faithfully verifies their observable business contract. Preserve a small set of UI-facing scenarios for UI contracts, use explicit fixtures and expected results, and connect the reusable subset to the appropriate local and CI feedback tier. Keep human exploratory testing for discovering new problems rather than repeatedly revalidating a large static script. Establish the before/after cost and feedback improvement.',
    exceptions:
        'Manual tests are appropriate for exploratory investigation, subjective aesthetics, evolving designs and costly scenarios where automation would be brittle or economically disproportionate. A small intentional manual release checklist with strong existing automated coverage is not this signal.',
    supportingPublications: [
        'software-engineering-at-google',
        'the-clean-coder',
        'xunit-test-patterns',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'the-clean-coder',
    'xunit-test-patterns',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
