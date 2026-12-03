import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/bloaters/large-class.md. Historical RG-CS-002 is not a database key. */
const signal = {
    slug: 'refactoring-guru-large-class',
    name: 'Large Class',
    summary: 'A class accumulates responsibilities and state that change for different reasons.',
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
        'An initially focused class attracts unrelated features because it already has access to convenient state and collaborators. The mechanism is responsibility accumulation, not a raw count of lines or methods. An Account class that enforces account invariants, formats reports and sends emails may contain separable policies.',
    consequences:
        'Unrelated changes touch the same owner and can interfere; tests need dependencies that the targeted operation does not use. Callers may become coupled to excessive state, and behavior may be duplicated because responsibility boundaries are hard to identify.',
    detection:
        "**DI constructor-overinjection cue (van Deursen & Seemann, Ch. 6):** Count injected *distinct services* as a reason to inspect a class, not as a scoring threshold or defect. Trace which methods use which collaborators, their distinct change drivers, and whether a coherent group (for example fulfillment and location services) belongs behind a meaningful domain facade. At application boundaries a coarse-grained orchestrator can justifiably coordinate many independent services. Replacing constructor arguments with property injection or a catch-all parameter bag conceals the same responsibility problem instead of fixing it. Do not issue this and RG-CS-004 separately for the same underlying SRP violation.\n\n\nThe second-edition SRP example has Employee calculate pay for accounting, report hours for HR, and persist records for database operations. The problem is a demonstrated collision between distinct *actors' reasons to change*, not a class merely containing three methods. Trace who specifies each behavior and whether changing one creates an unintended regression or repeated coordination in the others.\n\nChapter 13 examines a library `HoldingService` with only a handful of public methods but multiple possible business-policy change drivers, so file length and method count do not decide cohesion. Inspect implementation-level decisions such as return lateness, fine strategies and checkout periods, rather than judging the public UML view alone. The chapter explicitly recommends waiting for a real new requirement before speculative splitting, and warns that one-class-per-trivial-method extremes can be overengineering.\nGroup methods by the fields they use and the business or technical reasons they change. Look for clusters with little shared state, rare feature-specific fields and consumers that require only a small portion of the interface. Verify with change requests or representative commits, rather than equating a large cohesive aggregate with a defect. **AR-005** covers broad under-decomposition and **FE-001** covers monolithic UI components; for the same class with the same root cause, select the most diagnostic signal and report it only once.",
    remediation:
        'Use **Extract Class** for coherent responsibilities with their own state. **Extract Subclass** can isolate genuine variants or infrequently used behavior, but consider composition when subtype semantics are weak. **Extract Interface** can provide narrow client views even when implementation remains centralized. For presentation classes, extracting domain state may require **Duplicate Observed Data** with explicit synchronization. Test preserved invariants, public behavior and lifecycle before moving state.\n\nApply **Extract Subclass** only when behavior constitutes a real, substitutable variant rather than an optional feature flag; composition or a collaborator is often safer. **Extract Interface** provides a focused client-facing capability but does not by itself split the large implementation, so evaluate responsibility ownership separately.\n\nA **Mediator** may isolate collaboration logic when many independent peers coordinate through a central component, but adding one giant coordinator can create a different **Large Class**. Verify that responsibilities, state ownership and change reasons remain cohesive. Prefer several focused mediators or direct collaboration when there is no complex peer relationship.',
    exceptions:
        'A generated model, stable integration facade or cohesive domain aggregate can legitimately be large. Splitting a shared invariant across multiple objects may be worse than retaining one owner.',
    supportingPublications: [
        'refactoring-guru-smells-large-class',
        'refactoring-guru-extract-class',
        'refactoring-guru-extract-subclass',
        'refactoring-guru-extract-interface',
        'clean-code-2e',
        'antipatterns-1998',
        'dependency-injection-principles-practices-patterns',
        'refactoring-guru-design-patterns-mediator',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-2e',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
