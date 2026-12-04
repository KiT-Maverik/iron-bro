import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-055.md; database identity is allocated on import. */
const signal = {
    slug: 'ai-generated-code-and-tests-share-an-unverified-contract-interpretation',
    name: 'AI-Generated Code and Tests Share an Unverified Contract Interpretation',
    summary:
        'Generated implementation and tests agree on the same unsupported interpretation of ambiguous requirements, leaving independently specified behavior unverified.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['tests', 'agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An AI-assisted change provides both production code and apparently validating tests, but the expected outcomes in those tests have not been reconciled with an **independent statement of the intended behavior**. Both artifacts may reflect the same unconfirmed interpretation of ambiguous terms, boundaries or examples. The Chapter 2 postscript supplies a particularly useful example: the generated code and tests pass, yet the author notices a missing invalid Roman-numeral case (such as `IM`). This illustrates the need to assess the test oracle beyond the implementation's chosen validation technique; it is not evidence that every generated test suite shares this flaw. In Chapter 17, the author explores ambiguity in programming-by-prompt and uses explicit Given/When/Then scenarios as a cross-check; the broader common-mode test-oracle risk here is an **Iron Bro editorial inference** from that discussion, not a claim that the book proves every AI-written test is unreliable.",
    consequences:
        "- A green generated test suite can reinforce a mistaken assumption rather than the user's intended contract.\n- Distinct behaviors around casing, parsing, units, error cases or limits can be lost behind plausible assertions.\n- Repeated regeneration can change implicit semantics while tests evolve to accommodate the new implementation.",
    detection:
        "In Chapter 17, a minor prompt adjustment regenerated the Markov walker and fixed one symptom while changing end-of-sentence and case-handling behavior. Later, the author's independently stated Given/When/Then examples produced AI-generated **failing tests**, not reassuring green ones. The direct lesson is to preserve an independently defined behavioral oracle and run it after regeneration; the broader scenario where generated code and tests **both pass on the same incorrect interpretation** remains an Iron Bro inference, not what the book's final example demonstrated.\n\nChapter 13 explicitly advises generating tests from provided examples, **vetting those tests against the examples**, and then executing them; the author does not treat AI-written tests as a trustworthy independent specification by default. Chapter 16 further describes BA/QA-owned acceptance examples and a readable automated specification as a business-controlled behavioral oracle. Check whether an agent has silently changed expected assertions or invented boundary behavior without matching such an authoritative example. This is an evidence check, not a mandate that every repository adopt FitNesse, BDD syntax or a formal BA role.\nFor a material AI-generated behavioral change, identify a requirement, external contract, independently validated acceptance example, or trusted pre-existing regression oracle. Compare the proposed implementation **and** its assertions against that reference. Look for important behavior decided only in the new generated code/test pair, especially when the prompt leaves terms or boundary behavior undefined. Reproduce a mismatched case or document the specific unverified contract decision. Do **not** infer this issue simply from AI authorship, matching test/production commit timestamps, or the lack of a human-written test. Differentiate **TE-011** (asserting private implementation structure), **TE-008** (failing to execute test/feedback loops), **CC-023** (missing protection for consequential behavior), and **CC-037** (unverified refactoring).",
    remediation:
        'Resolve ambiguous semantics with the product owner, contract, specification or representative consumers. Add independently checked acceptance cases and relevant negative/boundary examples; run them against the implementation without automatically changing expected results to make tests green. Preserve known-good regression tests through regenerated changes and investigate conflicting results before adjusting implementation or tests.',
    exceptions:
        "Generated tests are entirely valid when their oracle is independently justified, for example by authoritative fixtures, cross-implementation checks, executable specifications, property laws or a domain expert's reviewed examples. Straightforward changes with explicit deterministic contracts may not need a separate BDD layer. No finding is warranted without a specific unsupported behavior assumption.",
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
