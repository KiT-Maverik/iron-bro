import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-023.md; database identity is allocated on import. */
const signal = {
    slug: 'high-risk-behavior-without-meaningful-regression-protection',
    name: 'High-Risk Behavior Without Meaningful Regression Protection',
    summary:
        'A consequential supported behavior has no effective automated test or equivalent verification despite a practical and necessary regression risk.',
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
        'A materially important behavior—such as a business invariant, data transformation, authorization decision, or error path—can regress without being checked by existing tests or another objective validation mechanism. Some small-looking operations warrant tests because they encode consequential policies, while some complex code is adequately protected through higher-level contracts. The issue is **demonstrated unprotected behavior**, not a demand for one test per function or an arbitrary coverage percentage.',
    consequences:
        '- A localized change can silently break a supported requirement.\n- Agents may interpret green tests or measured line coverage as proof of a behavior that has no assertion.\n- Regression investigation is slower because no focused executable contract documents expected results.',
    detection:
        "Chapter 32 defines the meaningful regression objective as **semantic stability**: tests should fail when required behavior is broken. It treats line/branch coverage, mutation testing and acceptance examples as complementary evidence, and none as a full guarantee. Inspect an identified business contract and a plausible violation before inferring inadequate protection; do not demand a universal 100% mutation or coverage score.\n\nChapter 28 discusses high-stakes software and argues for confidence proportional to the potential harm from wrong behavior. Establish a **specific consequential requirement and realistic failure** before requesting stronger evidence; do not turn the author's professional oath into an indiscriminate demand for exhaustive tests or a categorical ban on prototyping.\n\nChapter 21 describes Confirmability in terms of the ability to verify thousands of small behaviors and to notice regressions after each change. The checkout receipt example shows why tests over one conflated operation may fail to reach meaningful policy variants. Check the particular unprotected contract, not simply whether a project meets a team's numerical coverage target.\n\nChapter 14 contrasts a trustable, repeatable regression suite with high-risk code that developers fear changing, and recognizes difficult-to-automate hardware/GUI or subjective outcome boundaries. Chapter 16 treats independently reviewed, executable business acceptance examples as regression requirements for supported features. Verify that the **specific important behavioral contract** is protected at a suitable level or by a justified alternative; avoid declaring every unautomated visual judgment, hardware integration or undocumentated meeting a code defect.\nChoose a specific externally relevant requirement or invariant and identify a realistic change that could break it. Trace tests and other guarantees through their actual assertions, not filenames or existence alone. Verify whether the behavior is exercised meaningfully at unit, integration, end-to-end or property-based level; consider deterministic type, schema or static guarantees where they actually make the failure impossible. **Confirm** that an important failure mode remains practically unverified. Distinguish from TE-017 (missing negative-path cases), TE-007 (missing coverage tooling), TE-008 (agents fail to use testing feedback) and TE-015 (gaming coverage metrics); report once for the actual gap.\n\nAn important case from *The Clean Coder* is the untested overnight processing routine shipped under deadline pressure (Chapter 1, pp. 9–11). Investigate the exact release-critical workflow and check whether its last-revision automated validation was completed before release, even when changed files seem unrelated. A consciously skipped check qualifies only if it leaves a demonstrated significant behavior unprotected; do not report based solely on a team's calendar or choice of TDD.\n**Types and tests protect different invariants (Effective TypeScript, Item 77):** a compiler can reject a `string` returned from a function annotated `number` but not detect that an addition operation computes subtraction. Identify a material *semantic* business requirement that can regress despite type checking, and ensure tests or another oracle actually verify it. Conversely, avoid writing runtime tests that only restate compiler-rejected calls with impossible TypeScript argument types unless untrusted JS/JSON or a real compatibility boundary can pass those values at runtime. TY-024 covers a distinct gap: tests of the type-level inference, assignability and invalid-input contract itself.\n\nAn important case from *The Clean Coder* is the untested overnight processing routine shipped under deadline pressure (Chapter 1, pp. 9–11). Investigate the exact release-critical workflow and check whether its last-revision automated validation was completed before release, even when changed files seem unrelated. A consciously skipped check qualifies only if it leaves a demonstrated significant behavior unprotected; do not report based solely on a team's calendar or choice of TDD.\nAdditional source context (Code Complete, Ch. 20): the author distinguishes complementary quality-assurance techniques and argues that execution testing alone cannot be assumed to expose every relevant class of defect. For a high-risk code path, investigate the **actual assurance stack**—meaningful contract tests, static or formal checks where applicable, review of change-critical assumptions, and representative integration verification—rather than counting test cases. Report this signal only when a specific consequential behavior lacks credible protection; do not require a mandatory formal inspection or a fixed quality-activity quota for every repository.",
    remediation:
        'Add the smallest adequate assertion of observable contract behavior at the appropriate test level, focusing on the realistic regression risk. Include representative inputs, important limits or invariants and expected errors when meaningful. Reuse test helpers and fixtures without testing implementation-specific call order. Execute the test and verify that it would fail for a plausible contract regression.',
    exceptions:
        'Chapter 18 advocates pursuing 100% line and branch coverage but explicitly calls that an *asymptotic goal* and admits it may be impractical. Iron Bro does not enforce 100% as an automatic pass/fail criterion: a signal requires a specific material unsupported behavior whose meaningful tests or equivalent checks are absent. A measured percentage alone does not establish the defect.\nPrototype behavior without a stability requirement, code guarded by formally verified constraints, generated code fully validated by generator contracts, and tests whose maintenance cost exceeds credible risk may justify alternative assurances. Do not insist on testing trivial getter syntax or recreating library/framework tests merely because the code is short.',
    supportingPublications: [
        'clean-code-1e',
        'clean-code-2e',
        'the-clean-coder',
        'ub-mode-guide-rev-3da62bf',
        'a-philosophy-of-software-design',
        'effective-typescript-2e',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
    'a-philosophy-of-software-design',
    'effective-typescript-2e',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
