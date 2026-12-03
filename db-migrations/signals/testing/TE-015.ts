import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-015.md; original ID TE-015. */
const signal = {
    slug: 'coverage-metric-gaming',
    name: 'Coverage Metric Gaming',
    summary: 'Tests inflate coverage numbers without meaningful assertions or risk protection.',
    source: 'ai',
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
        'Tests or reporting practices are optimized for a numeric coverage target while providing little evidence about the behavior that matters. Examples include assertion-free execution tests added solely to raise line coverage, narrow exclusions that remove consequential code from the denominator, or a coverage increase presented as stronger protection when it was caused only by removing measured statements. **Coverage movement is not inherently gaming**; the signal requires concrete misleading use of the metric or sacrificed behavioral assurance.\n\nCoverage percentages rise through tests that execute code but fail to check consequential behavior, even though the metric is used as evidence of adequate verification. The issue is weak regression protection despite a seemingly strong number, not a high percentage in itself.',
    consequences:
        '- A dashboard can look healthier while faults in important behavior remain undetected.\n- Teams and agents may prioritize low-value test execution over assertions against realistic failure modes.\n- Unexplained source exclusions or changing denominators make apparent trends incomparable.\n\n- Executed lines can mask missing error, boundary, security and domain assertions.\n- Teams may prioritize hitting a threshold over proving important contracts, creating misleading confidence.',
    detection:
        "**Coverage interpretation (Tornhill, Chapter 9):** Inspect whether a coverage percentage is being presented as adequate proof of tested behavior, rather than used as a navigation aid for unexercised risks. The source also recognizes that friendly gamification can motivate adoption of automated testing; a target or leaderboard alone does not demonstrate this problem. Confirm weak consequential assertions or missing risk protection before reporting.\n\nChapter 32 explicitly cautions that coverage measures **execution**, not the strength of the assertions. Removing assertions can leave coverage high while invalidating the test's purpose. Diagnose deliberate or consequential metric-oriented loss of behavioral checks using the actual assertion/test changes, not the mere existence of a coverage threshold. If a specific **non-equivalent mutation survives** otherwise covered, consequential behavior, prefer the narrower `CC-056`; do not automatically generate both findings.\n\nChapter 21 argues that a coverage mandate such as 75% can produce test selection optimized around an attainable number, while difficult policy paths remain uncovered. This is a **risk to investigate**, not evidence that teams with a 75% threshold are gaming metrics. To report the signal, identify assertions that merely execute lines or actual consequential decisions left uncovered despite a cosmetically acceptable percentage.\nEvaluate whether tests assert meaningful failure behavior beyond executing covered lines. Compare the uncovered lines and their significance, executed behavior, assertion strength and both numerator and denominator before/after a refactor. Confirm an actual metric-driven omission or misrepresentation; a low or changed percentage alone does not prove gaming.\n\nInspect the actual coverage configuration, meaningful assertions, excluded modules, covered/uncovered paths and tests added around a reported improvement. For an apparent percentage increase, compare both covered statements and total statements across revisions and determine what changed. Test a plausible contract-violating mutation: would a passing suite still accept it despite claiming protection? Investigate whether metric thresholds or review claims are driving tests that only execute code, without inferring intent from a high percentage alone.\n\nIn *Clean Code* Chapter 16, the reported fraction for a smaller refactored date class illustrates denominator effects, not evidence of dishonest manipulation. *The Clean Coder* Chapter 8 (pp. 115–119) presents illustrative test-pyramid ratios and emphasizes actual assertions; neither publication establishes an Iron Bro quota. Distinguish TE-007 (missing instrumentation), CC-034 (an automated test lacks a machine verdict), and CC-023 (a specific consequential behavior lacks protection).\n\n- Inspect newly covered critical paths and determine whether assertions check correct state changes, outputs, failures and side effects, rather than merely successful execution.\n- Compare test claims with requirements and failure modes; run a targeted mutation or known-bad fixture when feasible to see whether the tests catch violations.\n- Flag only substantive weak coverage being presented as correctness assurance. High coverage and simple smoke tests are legitimate when combined with risk-appropriate verification; do not assume malicious metric manipulation.\n\n**Misleading outcome evidence (Khorikov, Ch. 1):** A test may execute all the target lines and branches while asserting none of the actual results, or checking a return value but omitting a material state change. Review all contractually relevant outcomes and distinguish paths only *reached* from paths whose failure would cause a red test. In Chapter 4, a passing trivial getter/setter test illustrates another low-risk case: many such checks can contribute to counts without reducing meaningful project risk. For a separate signal about neglected high-value behavior independent of coverage reporting, use TE-045.",
    remediation:
        'Define the contract risks the tests should detect and replace low-value execution-only checks with observable outcome, property, failure-path or integration assertions as appropriate. Make source inclusions/exclusions and denominator changes transparent; use line/branch maps as clues for untested behavior rather than as stand-alone pass criteria. Verify that the relevant tests fail for a credible incorrect implementation. Keep reasonable project-specific metrics as supporting indicators, not substitutes for behavior-focused review.\n\n- Add assertions for the most consequential observable behaviors and boundary failures, using independent expected results and appropriate fixtures.\n- Keep line/branch coverage as discovery indicators rather than proof of correctness; review meaningful risk and mutation sensitivity where practical.\n- Avoid adding brittle assertions merely to increase test count or coverage statistics.',
    exceptions:
        'Removing dead or duplicated code can legitimately improve a coverage ratio without adding tests. A smoke test whose only contract is successful startup may need no deeper assertion, and a coverage percentage can still locate gaps. Do not infer manipulation from a changed denominator, shallow-looking test, low score or an illustrative testing-pyramid ratio in isolation.\n\n- Smoke tests and broad traversal tests can be appropriate for startup/integration availability even when assertions are intentionally simple.\n- Coverage numbers are useful as supporting signals if not misrepresented as sufficient verification.',
    supportingPublications: [
        'software-engineering-at-google',
        'unit-testing-principles-practices-patterns',
        'your-code-as-a-crime-scene',
        'clean-code-1e',
        'clean-code-2e',
        'the-clean-coder',
        'martin-fowler-tests-as-data',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'unit-testing-principles-practices-patterns',
    'your-code-as-a-crime-scene',
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
