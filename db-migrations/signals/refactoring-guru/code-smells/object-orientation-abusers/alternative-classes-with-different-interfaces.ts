import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/object-orientation-abusers/alternative-classes-with-different-interfaces.md; historical RG-CS-006 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-alternative-classes-with-different-interfaces',
    name: 'Alternative Classes with Different Interfaces',
    summary: 'Alternative implementations of the same capability impose inconsistent interfaces on consumers.',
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
        'Two classes were built independently to perform comparable work but expose different method names, parameter contracts or return conventions. Consumers that should be able to substitute one implementation for another instead know both interfaces. This differs from two classes that merely look similar while intentionally serving different domains.',
    consequences:
        'Clients duplicate adaptation code or conditionally branch on implementation type. Equivalent fixes may be applied only to one class, obscuring which behavior is authoritative and preventing meaningful interchangeability.',
    detection:
        "Find clients switching between candidate classes; compare their observable behavior, error handling, side effects and lifecycle, not just similarly named methods. Confirm that at least one real use case requires interchangeability or that both reimplement one coherent capability. When supposedly interchangeable services share a declared protocol, compare exact request field names, URL structure, values, error semantics and other client-visible obligations. The chapter's taxi-dispatch case requires `destination` but one provider expects `dest`, forcing an exception path in the aggregator despite the common dispatch contract. If one is a different protocol or external library with incompatible contracts, unification may be impractical. Distinguish **AR-008**: if the core issue is a second unnecessary implementation, report it once rather than raising both signals.",
    remediation:
        "Use **Rename Method** for identical semantics under different names. **Move Method**, **Add Parameter** or **Parameterize Method** can align capabilities and signatures when their behavior truly matches. For shared partial implementations, **Extract Superclass** is a source technique; in codebases without an appropriate subtype relationship, a narrow interface or adapter may be safer. Consider retiring one redundant class only after mapping consumers and verifying behavior with the same contract tests.\n\nWhen actual clients require interchangeable capabilities, **Extract Interface** for the smallest common behavior and implement it consistently, or use adapters for external implementations. For a provider-controlled API that cannot be changed, confine schema and naming translation to a narrowly owned adapter or explicit provider configuration, and exercise each provider against the consumer's common contract. Do not spread provider-name checks across core dispatch behavior. **Add Parameter** only for genuinely missing input; **Rename Method** only for equivalent operations, and **Parameterize Method** only where a real input is the remaining difference. A common superclass requires substitutability, not just similar signatures.",
    exceptions:
        "Separate public libraries may need different APIs; adapters can be less disruptive than forcing a common class. Do not erase meaningful semantic differences or create inheritance purely to reduce the number of interfaces.\n\n**Clean Architecture source note (Chapter 9):** Robert C. Martin, _Clean Architecture_, Chapter 9 (supplied PDF pp. 77–79), extends Liskov substitutability beyond inheritance to REST services. In its taxi-dispatch example, a provider that expects `dest` instead of the shared contract's `destination` forces provider-specific command construction. This substantiates the existing inconsistent-interchangeable-interfaces signal rather than creating another LSP entry. An isolated, intentionally translated vendor difference is not by itself a defect if a reliable adapter preserves the application's contract.",
    supportingPublications: [
        'refactoring-guru-smells-alternative-classes-with-different-interfaces',
        'refactoring-guru-add-parameter',
        'refactoring-guru-rename-method',
        'refactoring-guru-parameterize-method',
        'refactoring-guru-extract-superclass',
        'refactoring-guru-extract-interface',
        'clean-architecture',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
