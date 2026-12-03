import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/bloaters/long-parameter-list.md. Historical RG-CS-004 is not a database key. */
const signal = {
    slug: 'refactoring-guru-long-parameter-list',
    name: 'Long Parameter List',
    summary:
        "A callable requires callers to coordinate a confusing set of arguments or reconstruct another object's data.",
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
        'The signature grows when algorithms are combined behind mode flags or object creation is moved to callers to reduce coupling. The smell appears when argument relationships and provenance become unclear: a shipping function taking street, city, postal code, country, service, priority and mode requires callers to assemble valid combinations repeatedly. Parameter count alone is not proof.',
    consequences:
        'Callers may swap same-typed arguments, pass inconsistent configurations or omit a signature change. Preparation and validation are duplicated, and booleans may mask distinct operations.',
    detection:
        "**Constructor-specific qualification (van Deursen & Seemann, Ch. 6):** A growing constructor list of unrelated volatile services can expose an SRP/cohesion problem, whereas a public function with many ordinary value inputs can have different underlying causes. The book's preference for a four-dependency threshold is explicitly a **personal heuristic**, not a valid automatic rejection cutoff. Correlate the required dependencies with methods and change drivers before recommending a service facade or responsibility split; don't solve it by simply hiding required services in mutable properties or an unstructured container. If the class has demonstrably unrelated responsibilities, use RG-CS-002 or AR-005 as the primary cause rather than counting the same issue twice.\n\n\nChapter 8 of the second edition explicitly calls the author's preference for at most three declared arguments **arbitrary**, and recognizes coherent ordered coordinate tuples, named/keyword arguments and documented mode setters as legitimate exceptions. Examine whether call sites actually swap same-typed values, reconstruct a domain object or require mentally decoding a boolean mode, not whether the signature exceeds a numeric limit. \nExamine several real call sites, not only the signature. Identify repeated argument groups, values extracted from one object, redundant derivatives and flags selecting mutually exclusive behavior. Verify an actual source of confusion or coupling. A mathematical function with several independent inputs or a fixed foreign interface may be clearer as explicit parameters.",
    remediation:
        '**Replace Parameter with Method Call** when a value can be safely derived from an existing collaborator; use **Preserve Whole Object** for several values already owned by one stable object, provided this does not import unwanted dependency. **Introduce Parameter Object** for a cross-source coherent group; separate functions when flags represent separate algorithms. Check order, defaults, overloads, validation and compatibility with focused tests.\n\nWhen a selector or mode argument actually chooses unrelated operations, **Replace Parameter with Explicit Methods**: expose descriptive operations with minimal parameters, rather than hiding distinct contracts behind one boolean or enum. For a derived argument, compute it inside the callee only when the callee legitimately owns the required context; otherwise explicit injection preserves a useful dependency boundary.\n\nA **Builder** may make construction readable when options are numerous, order-sensitive or subject to conditional invariants; it does not automatically fix an incoherent group of required arguments. A small constructor, typed options object or dedicated factory may be clearer. Validate mandatory fields before producing a usable instance, rather than moving inconsistent combinations into a fluent API.',
    exceptions:
        'Keep explicit parameters for pure operations or to preserve a useful narrow dependency surface. A giant options object can conceal rather than solve a poorly designed contract.',
    supportingPublications: [
        'secure-by-design',
        'refactoring-guru-smells-long-parameter-list',
        'refactoring-guru-introduce-parameter-object',
        'refactoring-guru-preserve-whole-object',
        'refactoring-guru-replace-parameter-with-explicit-methods',
        'refactoring-guru-replace-parameter-with-method-call',
        'clean-code-2e',
        'dependency-injection-principles-practices-patterns',
        'github-danvk-effective-typescript-blob-main-samples-ch-design-same-type-params-md',
        'refactoring-guru-design-patterns-builder',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-2e',
    'code-complete-2e',
    'dependency-injection-principles-practices-patterns',
    'secure-by-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
