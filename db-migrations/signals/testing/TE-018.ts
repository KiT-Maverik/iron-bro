import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-018.md; original ID TE-018. */
const signal = {
    slug: 'test-weakening-to-pass-ci',
    name: 'Test Weakening to Pass CI',
    summary: 'Assertions are weakened or tests skipped to get a green build instead of resolving the defect.',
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
        "A failed test or required check is addressed by deleting its assertion, narrowing inputs, marking the scenario skipped, weakening an expected value or removing the check from the quality gate, without establishing that its protected contract is obsolete or that the failure is otherwise covered. This can manufacture a passing status while retaining the original defect or losing an important regression guarantee. The evidence concerns **what protection was lost and why**, not an unsupported assumption about the author's motives.",
    consequences:
        '- CI can become green while the original failing behavior remains unverified.\n- Future regressions in the removed or diluted scenario may no longer be detected.\n- An agent may accept a status badge as proof of correctness even though the relevant oracle was removed.\n\n- The pipeline may pass only because a useful assertion, test scenario or required gate was removed rather than the underlying problem being addressed.\n- Subsequent regressions can escape while maintainers assume the original protection still exists.',
    detection:
        "Chapter 31 describes a recognizable integrity failure: a repeatedly red build becomes normalized and teams eventually disable the tests to restore green status while the underlying failure remains. Compare the disabled/weakened assertion with the unresolved required contract and the original failing revision; a justified test replacement, approved quarantine with tracked owner, or deliberate change of requirement is not automatically gaming.\nCompare weakened test expectations, skips or deletions with the original failure and any real product-contract change.\n\nInspect the failing run and the subsequent change to tests, test selection, skips, branch conditions, required-check configuration or snapshots. Establish the originally intended observable contract, why the prior check failed, and exactly which assertion or test path ceased to run or became easier to pass. Verify that no approved requirement change, demonstrated false-positive test, equivalent replacement check or documented temporary quarantine adequately explains the change. Where practical, restore the previous assertion against the current implementation or inject a representative bad result to demonstrate lost detection.\n\nChapter 7 of _The Clean Coder_ (p. 111) describes failing CI tests being taken out of a build and not restored. **CI-019** instead concerns routinely accepting a persistently red required baseline; TE-018 concerns a concrete weakening or bypass of protection, whether the resulting gate is green or not. Prefer a single root-cause finding when both labels could describe one action.\n\n- Inspect test skips, deletions, assertion changes, fixture rewrites and threshold/configuration relaxations in the diff, particularly adjacent to a failing CI run.\n- Reconstruct the original failure and compare it against the approved behavior and change scope. Determine whether the test exposed a product defect, infrastructure flake, invalid expectation or deliberately retired feature.\n- Report a weakening only if a required regression guarantee was lost without adequate justification. Intentional quarantine must have a bounded owner/retry plan; updating a test after a legitimate contract change is not inherently harmful.\n- Distinguish this from CA-016, which concerns unauthorized behavioral-contract changes even without an explicit CI-fixing motive. Prefer a single finding for one change.\n\n**Tracked quarantine countercheck (Software Engineering at Google, Chapter 23):** compare a newly skipped or suppressed failing test with the defect and risk that it originally protected. Determine whether the suppression has a linked issue/owner, known scope, retained failure visibility, a review or cleanup trigger, and suitable release-blocker classification. The Takeout case documents an accountable quarantine rather than demanding that every flaky or external-system failure block all work. Flag when a still-relevant assertion is silently removed or its quarantine is indefinite and unowned without compensating assurance; don't classify a documented, time-bounded, reviewed exception as test weakening. Where numerous known failures make a required gate chronically meaningless, prefer CI-019.",
    remediation:
        'Investigate the underlying failure first. Fix the product, fixture, environment or genuinely wrong oracle; keep the previous contract asserted unless an authorized requirements change makes it obsolete. If a check is legitimately replaced, show which new assertion provides equivalent or better protection. If temporary quarantine is unavoidable, record the failing case, owner, reason, visible status and conditions for restoration; keep compensating validation at an appropriate gate. Verify the corrected test fails for a representative contract violation and passes for the intended behavior.\n\n- Diagnose the failure first and correct the implementation, fixture or infrastructure cause. If behavior intentionally changed, document the approved contract and retain equivalent assertions for supported outcomes.\n- Quarantine a genuinely flaky test with an owner, tracking reference and restoration condition; do not silently skip it indefinitely.\n- Re-run required suites and check that the revised tests detect representative failures rather than merely returning green.',
    exceptions:
        'An obsolete assertion should change when the requirement is explicitly updated, a test is proven incorrect or an equivalent stronger check replaces it. A short-lived, visible quarantine with retained evidence and risk-appropriate alternate coverage can be valid. A deliberate optional experiment may be removed from a required gate without weakening supported production behavior. Do not classify every snapshot update or test deletion as concealment without checking the contract and replacement coverage.\n\n- Approved requirement changes can legitimately invalidate old expectations, and correctly scoped quarantines may be necessary to isolate flaky infrastructure.\n- Replacements must preserve required behavior coverage where feasible, with a bounded owner and restoration condition for temporary skips.',
    supportingPublications: [
        'software-engineering-at-google',
        'clean-code-2e',
        'the-clean-coder',
        'spotify-coding-agent-feedback-loops',
        'uber-ai-code-cleanup',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'clean-code-2e',
    'the-clean-coder',
    'company-spotify',
    'company-uber',
] as const satisfies readonly SignalSetSlug[];
export default signal;
