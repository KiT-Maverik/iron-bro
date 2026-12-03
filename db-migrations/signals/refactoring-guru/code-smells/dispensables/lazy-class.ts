import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/dispensables/lazy-class.md; historical RG-CS-017 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-lazy-class',
    name: 'Lazy Class',
    summary:
        'A class or subclass persists without enough useful behavior or boundary value to justify its maintenance cost.',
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
        'A class created for anticipated functionality can remain almost empty, or refactoring can move away its meaningful responsibilities while leaving a shell. Maintaining that class adds navigation and lifecycle decisions without an independent capability. Size is only a clue: a tiny class may encode a crucial boundary.',
    consequences:
        'Callers navigate more types and forwarding calls for no behavioral benefit; refactors must adjust artificial indirection, and the original responsibility becomes difficult to locate.',
    detection:
        'Inspect constructors, methods, consumers and historical intent. Determine whether the class actually owns behavior, enforces an invariant, provides substitution, isolates a dependency or serves a stable contract. A subclass that only renames its parent without distinct behavior is a stronger candidate than a small security or IO adapter. Distinguish **Middle Man** when the principal issue is pass-through delegation and **AR-009** when the unnecessary abstraction was introduced speculatively; report the concrete root cause once.\n\n**Concrete review example:** A wrapper class adds no validation, state, interface isolation, versioning or independent lifecycle, forwards every call to the same already-exported helper, and requires callers and tests to select an extra constructor solely to reach that helper. Trace the effective use graph and show an unnecessary dependency, repeated pass-through maintenance, or code-navigation obstacle that would disappear after inlining. A class with one line can still own a security boundary, lazy resource, DI seam or stable plugin contract; no line-count or method-count threshold makes it a finding. If the defect is *only* pass-through delegation, use RG-CS-023 (Middle Man); if it is premature speculation with no consumers, prefer AR-009. Do not duplicate reports for the same abstraction.',
    remediation:
        'Apply **Inline Class** to move a negligible responsibility back into its meaningful owner. **Collapse Hierarchy** when a subclass or superclass adds no valuable variation. Update references and regression-test polymorphic consumers, dependency injection and public compatibility. Do not move behavior into an already oversized class merely to eliminate a small type.\n\nUse **Collapse Hierarchy** when subclass and superclass have converged in behavior and contracts, not merely because one type has few lines. Preserve callers using runtime type checks, dependency-injection bindings or serialized discriminators; consider whether an intentional API boundary justifies the remaining layer.',
    exceptions:
        'A deliberately thin API boundary, marker abstraction, transport adapter or stable plugin interface can earn its place without many methods. Credible scheduled extension work can also justify keeping a small scaffold.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-smells-lazy-class',
        'refactoring-guru-inline-class',
        'refactoring-guru-replace-subclass-with-fields',
        'refactoring-guru-collapse-hierarchy',
        'a-philosophy-of-software-design',
        'antipatterns-1998',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
