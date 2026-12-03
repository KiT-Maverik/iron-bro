import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-002.md; original ID TE-002. */
const signal = {
    slug: 'unnecessary-test-scope',
    name: 'Unnecessary Test Scope',
    summary:
        'An individual test combines more behaviors, dependencies or integration setup than its regression objective requires.',
    source: 'human',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An individual test combines independent behaviors or requires broad setup, dependencies and interactions that are not necessary to establish its intended guarantee.',
    consequences:
        '- Excessive setup and unrelated behavior increase execution and maintenance costs, obscure failure causes, and make focused debugging harder.',
    detection:
        "Meszaros's **Eager Test** groups independent conditions in one test such that an earlier failed assertion prevents later guarantees from being evaluated. When the test verifies one cohesive workflow rather than several unrelated behaviors, several assertions may be appropriate. Distinguish a justified multi-component characterization/pinch-point test from broad setup that adds no unique assurance.\n\nIdentify the regression guarantee of each test. Inspect whether unrelated assertions, operations, providers or dependencies could be removed or tested independently without losing that guarantee. Distinguish unnecessary scope within an individual test from monolithic test-file organization (TE-003). As Feathers explains, broad tests can be slower and harder to localize: trace whether this particular test must traverse application, database or UI setup merely to exercise a narrower behavioral rule. Do not misclassify a necessary integration contract simply because it crosses component boundaries.\n\n_Clean Code_ distinguishes a single meaningful Act from a mechanical one-assert rule. Check whether independent state transitions or presentation-only navigation are required for the particular business guarantee; a cohesive multi-step integration workflow may be justified.\n\n**Book-specific cohesion check (Khorikov, Chs. 2–3):** A meaningful unit of behavior may cross several classes. When an alleged unit test interleaves several independent actions and verifications, determine whether it really protects multiple contracts or one intentional stateful scenario. If the latter is a slow integration workflow in which one step establishes the next, splitting it mechanically may reduce readability and increase setup cost. Multiple assertions about one cohesive outcome are not evidence of excessive scope. In otherwise simple tests, branching on test data can obscure which expected outcome is actually asserted; inspect whether all intended paths assert their guarantees.\n\n**Expensive stateful integration workflows (Khorikov, Ch. 8):** An integration test may intentionally execute sequential, dependent actions where each action prepares the next expected state and the external setup is costly. Before extracting each action into a separate test, measure whether the proposed split replicates expensive infrastructure without adding meaningful failure localization or contract coverage. A single unit test verifying unrelated behaviors remains a good candidate for splitting; a cohesive multi-step integration contract may not be.\n\n**Behavior-versus-method countercheck (Software Engineering at Google, Chapter 12):** identify the independent behavior intended by a test that follows the structure of one production method. If that method performs several distinct outcomes, determine whether the test hides their relevant conditions or groups unrelated assertions in a way that makes failures difficult to localize. Test names and data should communicate the intended observable behavior, not simply echo the method name. Do not split a meaningful transactional scenario into unrelated fragments; several assertions can confirm one cohesive contract.",
    remediation:
        'Test cohesive behaviors at the smallest sufficient scope. Separate independent scenarios and remove irrelevant setup while retaining integration coverage for real cross-component or cross-system contracts.\n\nChapter 12 describes an important transitional case: a _pinch-point test_ can deliberately exercise a small cluster of related classes so that several legacy changes are covered before each class is independently testable. Assess whether its assertions can detect the intended effects and whether the combined setup remains proportionate. Avoid recommending immediate deletion of a useful higher-level characterization test; narrow it later when focused tests provide the same guarantee.\n\nWhen a stable application boundary can verify a business rule without volatile UI interactions, shift that focused check to the narrower boundary while retaining a representative UI/integration test of the real workflow.',
    exceptions:
        'Integration and end-to-end tests legitimately exercise multiple interacting units when their combined behavior is the intended guarantee. Multiple assertions may establish one cohesive contract; atomicity does not mean one assertion per test.',
    supportingPublications: [
        'software-engineering-at-google',
        'unit-testing-principles-practices-patterns',
        'xunit-test-patterns',
        'working-effectively-with-legacy-code',
        'clean-code-1e',
        'clean-code-2e',
        'the-clean-coder',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'unit-testing-principles-practices-patterns',
    'xunit-test-patterns',
    'working-effectively-with-legacy-code',
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
] as const satisfies readonly SignalSetSlug[];
export default signal;
