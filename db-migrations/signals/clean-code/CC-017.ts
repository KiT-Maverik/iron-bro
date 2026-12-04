import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-017.md; database identity is allocated on import. */
const signal = {
    slug: 'required-invariant-enforced-only-by-convention',
    name: 'Required Invariant Enforced Only by Convention',
    summary:
        'A consequential structural or lifecycle rule depends on reviewers remembering it despite feasible enforcement in code or automation.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['repository', 'tooling'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The project has an important contract—such as module layering, permitted states, mandatory implementation coverage, or an ownership boundary—but compliance depends entirely on informal naming, comments, or reviewer memory. A supported operation or new implementation can violate the contract undetected even though an appropriate structural or automated guard is practical. The problem is **demonstrated fragile enforcement of a meaningful rule**, not the absence of a custom validator for every convention.',
    consequences:
        '- AI agents and human contributors can introduce invalid implementations while passing routine checks.\n- Repeated review comments and manual audits become a substitute for reliable feedback.\n- Documentation states guarantees that the codebase does not actually maintain.',
    detection:
        'Identify a concrete documented invariant and a feasible counterexample in the current architecture. Check whether language types, access modifiers, exhaustive dispatch, module boundaries, existing linters, schema validation, tests, or CI already reject the violation. Look for repeated real drift or a meaningful failure risk. Confirm a practical, proportionate enforcement strategy before reporting. Distinguish from AR-006, which concerns inconsistency across equivalent implementations, and TL-003, which warns against duplicating checks already enforced elsewhere.',
    remediation:
        'Choose the lightest robust guard at the proper boundary: narrow types and constructors, encapsulation, exhaustive matching, package exports, a focused lint rule, or targeted integration assertions. Reuse existing tools and keep feedback actionable; validate the guard using an intentionally invalid example. Document remaining conventions that are inherently judgment-based instead of forcing brittle automation.',
    exceptions:
        'Aesthetic conventions, low-risk guidelines, exploratory prototypes, or rules too contextual to encode reliably can remain documented review guidance. A guard that is costly, noisy, or creates new accidental coupling may be worse than a well-maintained convention.',
    supportingPublications: ['clean-code-1e', 'ub-mode-guide-rev-3da62bf'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
