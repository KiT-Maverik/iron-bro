import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/composing-methods/unnecessary-method-indirection.md; historical RG-RT-001 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-unnecessary-method-indirection',
    name: 'Unnecessary Method Indirection',
    summary: 'A tiny forwarding function adds navigation without expressing a useful intent or contract.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A helper adds another hop to a call chain but provides neither a useful semantic name nor behavior, encapsulation or compatibility. For example, a private `doWork()` that only invokes `performWork()` with identical arguments may force navigation without establishing any new contract. A one-line method is not inherently redundant.',
    consequences: 'Readers follow unnecessary indirection and changes require coordinated editing of trivial wrappers.',
    detection:
        "The appendix gives two opposed perspectives: Ousterhout's **shallow methods** hide little detail behind additional interfaces, and tightly coupled helpers force readers to jump between them; Martin argues that well-named method boundaries can still be useful for expressing separate concerns and that inlining is available when a split fails. Confirm a *real shallow forwarding interface or hidden cross-call state condition* in the target code; neither small method size nor the authors' disagreement alone creates a finding. When the root cause is a hidden temporal prerequisite, prefer **CC-018**, not duplicate method-indirection findings.\n\nIn Chapter 10, the author cautions that extracting an entire function into a pure delegator or splitting two trivial assignment lines into helpers adds **no meaningful abstraction**; he also acknowledges that deeply entangled helper functions can be worse than one cohesive unit and that strategic inlining after exploration may be wise. Weigh the informational value of a helper's name against actual navigation cost, not its line count. \nFind trivial wrappers, then trace their callers, overrides, visibility and delegated implementation. Check whether the wrapper names a business step, protects API stability, enforces authorization, supports dependency substitution or is used as a framework hook. Report only when removing the hop has a concrete readability or maintenance benefit, not just because the body is short. Distinguish from **Middle Man** (RG-CS-023), which concerns a class dominated by pass-through delegation; one root cause merits one finding.",
    remediation:
        "Use **Inline Method** selectively where the helper's name is no clearer than its implementation. Replace call sites, preserve receiver binding and evaluation order, and remove the method only after checking overrides, reflection, public consumers and stack/error behavior. Prefer retaining a concise, intent-revealing helper over expanding a complex caller.",
    exceptions:
        'A tiny domain operation, adapter, interface implementation, security boundary, test seam or compatibility alias can be valuable precisely because its public contract is stable. Do not inline methods only to decrease function count.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-inline-method',
        'clean-code-2e',
        'a-philosophy-of-software-design',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
