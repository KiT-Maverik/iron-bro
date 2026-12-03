import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/dispensables/duplicate-code.md; historical RG-CS-014 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-duplicate-code',
    name: 'Duplicate Code',
    summary: 'Equivalent behavior is implemented independently in places expected to follow the same rule.',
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
        'Identical or conceptually equivalent logic is maintained in more than one place. It often grows through copying a nearly suitable fragment or through independent feature development; sometimes two different algorithms perform the same job. Superficial textual similarity is only a clue: the smell requires a shared rule or change driver.',
    consequences:
        'Bug fixes and policy changes may reach only one copy, leaving inconsistent outputs. Separate implementations expand test and review effort, and repeated code can conceal the canonical behavior.',
    detection:
        "Chapter 8 of the second edition explicitly separates **essential duplication**, which should evolve with one actor's rule, from **accidental duplication**, whose owners have distinct reasons to change. The latter must not be merged just because the fragments look alike. Confirm shared policy ownership and change history before extracting a shared helper, even when an identical traversal or calculation is copied into two modules. \nCompare copied fragments, similar operations in siblings and differently written algorithms with the same contract. Check that inputs, outputs, error handling and evolution genuinely coincide; ask whether one expected change must update all copies. Chapter 16 proposes a decisive change-driver check: if a change to one instance must also be made to the other, the duplication is likely genuine; if two visually similar use-case screens, algorithms or data structures are expected to evolve for different reasons, treating them as one abstraction can create harmful coupling. Verify with requirements and representative history, not just textual similarity. A repeated test setup or deliberate independent bounded-context implementation may be legitimate. **AR-008** concerns creation of a parallel implementation; for one duplicate root cause, report a single finding.\n\n**Hardware-target selector check (Chapter 29):** search repeated compile-time target decisions such as `#ifdef BOARD_V2` across otherwise reusable application modules. Confirm that the repeated condition is one common **platform-selection decision** that must be updated together; a single conditional in a board driver is not a duplicate-code defect. When substantial code differs legitimately by target, do not combine unrelated implementations merely because their macros match.\n\n**Accidental reuse check (Chapter 7):** when two similar calculations are merged into a shared helper, confirm both consumers have the *same actor-driven rule* and will require the same future changes. In the book, accounting and HR initially calculate non-overtime hours similarly, but only accounting needs a later algorithm change. Combining them behind `regularHours()` then breaks HR. If the two obligations can evolve independently, shared code is not necessarily a correctness improvement.",
    remediation:
        'Use **Extract Method** within one class; for sibling subclasses, evaluate **Pull Up Field**, **Pull Up Constructor Body** or **Form Template Method** only if the shared hierarchy is sound. For unrelated classes, **Extract Class** and composition may be preferable to **Extract Superclass**. Use **Substitute Algorithm** when truly equivalent algorithms can be consolidated. **Consolidate Conditional Expression** or **Consolidate Duplicate Conditional Fragments** addresses repeated condition logic. Capture representative behavior and edge cases before deduplicating; sharing code that will evolve independently creates coupling.\n\nWhen copies differ only in legitimate data values, **Parameterize Method** instead of retaining one method per constant. For siblings, **Pull Up Method** after aligning both contracts and behavior; **Pull Up Field** only for the same domain property, and **Pull Up Constructor Body** only when initialization order and invariants match. **Form Template Method** can share an algorithm sequence while leaving true variant steps in subclasses. **Extract Superclass** only for a genuine subtype abstraction; otherwise favor composition.\n\nFor genuinely repeated hardware selection policy, centralize board/processor binding in a HAL, driver package or build configuration while preserving the target-specific branches where they belong. Verify builds for supported targets and off-target test configurations; avoid replacing clear local platform variants with opaque global behavior.\n\nFor similar but independently owned policies, keep the separate behavior or extract only the small genuinely common invariant, rather than deduplicating a whole business rule on textual similarity. Use the change-owner test before introducing a shared helper or base class.\n\n**Pattern alternatives:** Where subclass algorithms have a truly identical sequence with variant steps, **Template Method** may consolidate their skeleton. Repeated cross-cutting logic may instead belong to a scoped **Decorator** or middleware step. Ordered, reusable checks with explicit forwarding semantics may fit a **Chain of Responsibility**. Verify shared change drivers and execution order; avoiding textual duplication alone does not justify a framework.',
    exceptions:
        "Chapter 18 explicitly states that nearly identical code serving distinct actors or change drivers can be **accidental duplication** that should remain separate and evolve independently. Group only one real shared rule; do not use textual match percentage or code token counts as a mandatory deduplication trigger.\nSimilar syntax can implement different domain obligations, or duplication may intentionally isolate independent modules, deployment boundaries or readable tests. In particular, two initially identical screens for independent use cases can be valid deliberate duplication, and a persistence DTO and view model can legitimately share fields without sharing their lifecycle. Do not collapse copies if the extracted abstraction is less clear than the original implementations.\n\n**Clean Architecture source note (Chapter 16):** Robert C. Martin, *Clean Architecture*, Chapter 16 (supplied PDF pp. 129–130), separates **true duplication** (copies expected to require the same future edit) from **accidental duplication** (similar code owned by independently evolving use cases). He uses similar UI screens, algorithms, queries and data structures as examples where eager consolidation can misplace responsibility. This directly supports RG-CS-014's evidence rule and false-positive checks; it is not a recommendation to preserve every copy.\n\n**Clean Architecture source note (Chapter 29):** James Grenning, 'Clean Embedded Architecture,' in Robert C. Martin's *Clean Architecture* (supplied PDF p. 207), describes thousands of scattered `#ifdef BOARD_V2` switches and recommends confining hardware selection behind a HAL with linker/runtime binding where viable. This supports **RG-CS-014** when selectors duplicate the same change decision; it is not a blanket rule against conditional compilation.\n\n**Clean Architecture source note (Chapter 7):** Robert C. Martin, *Clean Architecture*, Chapter 7 (supplied PDF pp. 65–67), demonstrates **accidental coupling through overzealous deduplication**: `calculatePay` and `reportHours` share `regularHours`, despite distinct CFO and COO policy obligations. This is an explicit *false-positive limitation* on RG-CS-014—similar code with independently evolving rules may need to remain distinct. It is not a claim that duplicated identical policy decisions are desirable.",
    supportingPublications: [
        'secure-by-design',
        'refactoring-guru-smells-duplicate-code',
        'refactoring-guru-replace-temp-with-query',
        'refactoring-guru-parameterize-method',
        'refactoring-guru-pull-up-field',
        'refactoring-guru-pull-up-method',
        'refactoring-guru-pull-up-constructor-body',
        'refactoring-guru-extract-superclass',
        'refactoring-guru-form-template-method',
        'github-unclebob-ub-mode-blob-3da62bf3fcfd2034de41f30d920d2739e566171f-skill-md',
        'clean-code-2e',
        'clean-architecture',
        'a-philosophy-of-software-design',
        'antipatterns-1998',
        'refactoring-guru-design-patterns-template-method',
        'refactoring-guru-design-patterns-decorator',
        'refactoring-guru-design-patterns-chain-of-responsibility',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-architecture',
    'clean-code-2e',
    'code-complete-2e',
    'secure-by-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
