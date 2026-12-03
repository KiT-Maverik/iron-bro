import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-005.md; original ID TE-005. */
const signal = {
    slug: 'incomplete-test-discovery',
    name: 'Incomplete Test Discovery',
    summary: 'Standard test commands silently exclude files because of hardcoded selections or incomplete globs.',
    source: 'human',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The default test command silently excludes valid tests belonging to its intended baseline suite, for example through explicit file lists, incomplete discovery patterns or configuration exclusions.',
    consequences:
        "- New tests may never execute and CI can report misleading success.\n\nNewly added or renamed test files may never run under the actual CI entrypoint, so green builds become misleading evidence of coverage. A defect can ship even though a developer authored a test that would have detected it; the unsoundness arises from discovery, not from an assertion's quality.",
    detection:
        "Establish which test files and cases belong to the command's _intended baseline_ and compare that inventory with actual runner discovery in CI. Inspect globs, manually enumerated suites, nested paths, renamed tests and committed skip/ignore/only markers. Check whether a new valid test can be added and executed without manually editing an unrelated list.\n\nThe evidence is an **unintended omission**, not explicit enumeration itself: constrained frameworks may use a verified list, and named smoke/integration suites may intentionally select subsets when required broader gates still execute. Inspect temporarily disabled tests for a visible owner and restoration plan. TL-002 concerns fragile enumeration generally; use TE-005 only when coverage of the intended baseline is demonstrably lost.\n\n_The Clean Coder_ Appendix A describes runner discovery, while the linked Salesforce production-review case illustrates why exit code zero alone cannot establish that eligible suites actually ran. Compare the expected test inventory with the runner's reported executed cases.\n\n**CI protection check (Software Engineering at Google, Ch. 1):** For a critical behavior whose regression test is intended to protect shared infrastructure changes, trace that test from file or suite registration through the standard CI invocation. If the expected baseline command silently excludes it, a green run is misleading. Independently scheduled or explicitly scoped integration suites can be valid; inspect the promised test gate before reporting.",
    remediation:
        'Prefer native discovery or complete verified globs for baseline tests; where explicit enumeration is necessary, check its completeness automatically. Provide native single-test and named-suite selectors instead of commenting out other tests for focused runs. Make quarantines explicit and tracked, and verify CI executes every required tier. Add a representative new test file and confirm baseline discovery includes it.\n\nMake the baseline test inventory observable in CI so a green exit without required discovered cases is reported as incomplete validation.',
    exceptions:
        'Explicitly scoped commands and deliberately separate smoke, integration, end-to-end or framework-specific suites may exclude unrelated tests when their scope and required execution paths are clear. The defect is an unintended omission, not the existence of multiple suites.',
    supportingPublications: [
        'software-engineering-at-google',
        'xunit-test-patterns',
        'the-clean-coder',
        'salesforce-ai-agent-production-change-reviews',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'xunit-test-patterns',
    'the-clean-coder',
    'company-salesforce',
] as const satisfies readonly SignalSetSlug[];
export default signal;
