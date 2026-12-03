import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/object-orientation-abusers/switch-statements.md; historical RG-CS-008 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-switch-statements',
    name: 'Switch Statements',
    summary: 'Conditional dispatch embeds variant-specific behavior that is complex or repeatedly scattered.',
    source: 'ai',
    category: SignalCategoryCode.CDQ,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A complex switch or if/else cascade decides behavior by type code, object kind or runtime state. The same discriminator may be examined at multiple locations, forcing every new variant to change several decisions, but a **single overly complex conditional** can also be the smell. Syntax alone is not the issue: the question is whether variation-specific policy lacks a coherent home.',
    consequences:
        'Adding a new variant can miss one branch, duplicate default behavior or produce inconsistent state transitions. Large conditionals obscure which cases share logic and which invariants apply to each variant.',
    detection:
        "The second edition's Video Store example shows two separate switches using the same movie/rental type to calculate charges and points; additional feature-specific switches would multiply the extension sites. It first moves variant ownership to the `Rental` and then encapsulates supported variation behind `RentalType` implementations. The author permits a dispatching switch inside a concrete factory/composition module; a single closed, exhaustive type match with stable variants needs no mandatory subclassing. \nFind the discriminator and list all its branches and callers. Evaluate cognitive complexity, nested conditions, duplicated policies, exhaustiveness and change history. Confirm a meaningful variant model or a simpler cohesive dispatch location. A single exhaustive match on a closed discriminated union may be safer than polymorphism; a factory choosing one constructor is also normal. Where a raw type code is the underlying issue, coordinate with Primitive Obsession instead of duplicating one finding.",
    remediation:
        'First **Extract Method**, then **Move Method** if dispatch belongs nearer its data. For genuinely variant-dependent behavior use **Replace Type Code with Subclasses**, **Replace Type Code with State/Strategy** and **Replace Conditional with Polymorphism** as appropriate; a strategy table or exhaustive pattern match can be a lighter alternative. For a small conditional routing to one method with varied parameters, **Replace Parameter with Explicit Methods** may be simpler. Consider **Introduce Null Object** only when null represents coherent alternative behavior. Test every branch, default and state transition before and after.\n\nFor a public method whose flag selects substantially distinct operations, **Replace Parameter with Explicit Methods** can remove dispatch and give callers intent-revealing names. Choose this over subclassing when only a small, stable set of operations is involved; verify both paths remain reachable and consumers can migrate without breaking compatibility.\n\n**Pattern alternatives:** Consider **State** when transitions and state-dependent behavior change together, **Strategy** when a caller chooses among interchangeable algorithms, and **Visitor** when many stable element types need separately evolving operations. Choose the lightest honest representation; a closed exhaustive union match or table-driven dispatch is often simpler. A missing named pattern is never itself evidence of the smell.',
    exceptions:
        "Chapter 12 supplies the strongest counterexample to unconditional polymorphism: when business changes mainly add **new operations** over a stable set of record types, procedural/exhaustive switches can be easier to extend than editing each subtype. Conversely, when adding a new type forces many scattered switches to change, per-type behavior may localize updates. Chapter 13's library fines use a Strategy for independently changing fee policies, but even the shown enum needs a new case for a new material category. Always establish the real change axis and supported extension contract before recommending a pattern.\nSimple switches, exhaustive unions, parsers and factories often express intent better than a hierarchy. Do not introduce one class per branch without clear behavioral variation or real extension pressure.",
    supportingPublications: [
        'refactoring-guru-smells-switch-statements',
        'refactoring-guru-replace-type-code-with-subclasses',
        'refactoring-guru-replace-type-code-with-state-strategy',
        'refactoring-guru-replace-conditional-with-polymorphism',
        'refactoring-guru-replace-parameter-with-explicit-methods',
        'clean-code-2e',
        'refactoring-guru-design-patterns-state',
        'refactoring-guru-design-patterns-strategy',
        'refactoring-guru-design-patterns-visitor',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
