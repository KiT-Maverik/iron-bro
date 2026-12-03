import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-033.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-unverified-generated-regression-failures',
    name: 'Unverified Generated Regression Failures',
    summary:
        'Automatically generated failing tests are treated as proof of a code regression without validating test assumptions, change intent and reproducibility.',
    source: 'ai',
    category: 'TST',
    areas: ['tests', 'ci-cd', 'agent-workflows'],
    problem:
        'A generated test fails on a proposed diff or detects a parent-versus-child behavior difference and an automated process labels the change a defect, blocks delivery or directs code modifications. The generated test may be asserting an unsupported contract, relying on flawed setup, violating a prerequisite, or treating an intentional behavior change as a regression. A failure alone proves the test expectation and implementation disagree; it does not establish which is correct.',
    consequences:
        '- Engineers spend review time investigating nonissues or make unnecessary code changes to appease incorrect generated tests.\n- CI policy can block valid changes or cause agents to restore obsolete behavior.\n- Inflated or unverified findings reduce trust in genuinely valuable generated regression tests.',
    detection:
        "- Collect the generated test, change revision, test environment, fixture setup, failure trace and expected/actual output. Check reproducibility and whether the failure depends on nondeterministic state or invalid assumptions.\n- Investigate the test's independent correctness oracle: accepted requirements, an invariant, domain-owner evidence or a well-supported regression explanation. Compare parent/head behavior while accounting for intentional changes.\n- Keep unexplained failures as investigatory leads; do not block delivery or direct code changes as though a generated assertion proves its own correctness. Distinguish this from deliberate mutation tests and real newly discovered invariants.",
    remediation:
        '- Separate test generation from adjudication. Validate failing tests using deterministic checks, known contracts, relevant traces and contextual review before blocking delivery.\n- Require an actionable failure report that states the violated requirement, how the test demonstrates it and the supported repro path.\n- Distinguish intentional behavior changes, flaky tests and invalid generator assumptions; retain useful tests once their contract has been verified.',
    exceptions:
        '- A generated test can correctly discover an undocumented but real invariant; absence of a prior written specification does not automatically invalidate a reproducible defect.\n- Intentional mutation/fault-injection workflows may deliberately generate tests that fail; those are exploration evidence rather than release blockers until verified.',
    supportingPublications: [
        'article-fb-security-catching-bugs-before-they-land-jittestings-human-on-the-loop-approach-at-full-scale',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-meta'] as const satisfies readonly SignalSetSlug[];
export default signal;
