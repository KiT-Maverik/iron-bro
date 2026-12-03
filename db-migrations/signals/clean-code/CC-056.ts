import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-056.md; database identity is allocated on import. */
const signal = {
    slug: 'covered-critical-logic-is-insensitive-to-meaningful-mutations',
    name: 'Covered Critical Logic Is Insensitive to Meaningful Mutations',
    summary:
        'Tests execute consequential code but fail to detect realistic semantic changes to its observable contract, despite apparently adequate coverage.',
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
        'A test suite traverses important behavior, but assertions are too weak or misdirected to fail when that behavior changes incorrectly. A meaningful mutation such as inverting a comparison, changing a boundary, or replacing an essential result can survive execution of the relevant tests. The second edition uses mutation testing to improve confidence in **semantic stability**; it does not imply that every mutation must be killed or that a numerical mutation score proves correctness.',
    consequences:
        '- Line or branch coverage creates false confidence about regression protection.\n- High-impact semantic changes pass CI undetected, especially around calculations, conditions and edge behavior.\n- Refactoring or generated rewrites can quietly change public outcomes.',
    detection:
        "Chapter 32 specifies the meaningful mutant as a change in program semantics and calls mutants that leave all tests passing **surviving mutations**. To confirm a finding, first establish that the mutation changes a **required** observable outcome; an equivalent mutation, irrelevant operator transformation or deliberately unspecified behavior is not a test weakness. The chapter calls eliminating survivors an ideal, while acknowledging substantial runtime cost even for small systems. Target consequential surviving mutations rather than treating a raw mutation score, skipped whole-project mutation tooling, or the author's 100% aspiration as an automatic defect.\nIdentify a consequential requirement and tests that claim to protect it. Use manual fault injection or a suitable mutation-testing tool to introduce a **realistic non-equivalent behavioral mutation**. Confirm that the mutated code is actually reached and that the expected public behavior should differ, yet the relevant assertions still pass. Rule out equivalent mutations, unreachable paths, flaky execution, unsupported mutation operators and behavior intentionally outside the contract. Distinguish **TE-015** (metric gaming, which need not be present), **TE-007** (coverage instrumentation absent), and **CC-023** (no meaningful behavioral protection at all). Prefer this focused signal when there are tests and coverage but a demonstrated weak oracle.",
    remediation:
        'Strengthen behavior-oriented assertions and representative examples for the surviving consequential mutation; include boundaries or independent reference values that discriminate correct from incorrect behavior. Keep the test isolated enough to give a reliable failure. Use mutation scores to prioritize investigation, not as inflexible 100% targets, and rerun the original and mutated tests to validate the improvement.',
    exceptions:
        'Equivalent, unobservable and intentionally unspecified mutations do not signal a defect. Mutation testing may be too costly for some code and can be targeted to high-risk logic. A suite with trustworthy contract/property tests may be adequate even without a mutation tool; absence of a score alone is not a finding.',
    supportingPublications: ['clean-code-2e', 'ub-mode-guide-rev-3da62bf'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
