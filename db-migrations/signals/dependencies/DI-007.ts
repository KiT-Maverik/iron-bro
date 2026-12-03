import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-007.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-dependency-activation-and-lifetime-mechanics-leak-into-consumer-contracts',
    name: 'Dependency Activation and Lifetime Mechanics Leak Into Consumer Contracts',
    summary:
        'Ordinary business consumers receive factories, lazy wrappers or disposal obligations solely to implement infrastructure activation or resource-lifetime choices they do not own.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['dependencies', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A consumer that conceptually needs a service is required to accept `Lazy<Service>`, `Func<Service>`, a parameterless `ServiceFactory`, or a disposable service interface **solely because a particular implementation is expensive, pooled, short-lived, or created on demand**. The consumer then calls `.Value`, `Create()`, `Dispose()` or analogous lifecycle methods despite having no legitimate reason to control implementation activation or ownership.\n\nThis is a **leaky consumer contract**: the application composition boundary's implementation choice becomes a requirement on business logic and tests. It can arise even when the factory or lazy wrapper is a perfectly valid implementation technique _inside_ the composition boundary.",
    consequences:
        "- Changing a service from eager to lazy, transient to pooled, or one concrete implementation to another triggers edits across unrelated consumers and their tests.\n- Consumers duplicate instance selection, early/late activation, release calls or exception handling and can accidentally retain a resource too long or close it too early.\n- Tests must construct lifecycle wrappers and assert incidental factory behavior rather than the consumer's actual business contract.",
    detection:
        "**Composition-side composite exception (van Deursen & Seemann, Ch. 15):** To work around limitations in registering open-generic event handlers, a container-specific implementation may legitimately hold `IServiceProvider` and a list of handler types _inside the composition root's own composite/activation adapter_. Flag only when ordinary business consumers must know the container, resolve handler classes, or implement lifetime selection that could remain behind the behavioral interface. Conversely, do not hide genuinely consumer-owned scopes or runtime plugin selection inside fake services.\n\n1. Inspect consumer-facing constructor/function signatures for injected factories with parameterless creation, `Lazy<T>`, `Func<T>`, lifetime handles, or `Dispose`/`Close` on service contracts.\n2. Trace **why the consumer needs the wrapper or factory**. Does it choose among business-requested variants or create a per-item domain object, or does it only obey a particular infrastructure service's activation/disposal strategy?\n3. Compare at least one relevant alternate implementation or supported lifetime choice: could the consumer operate on an ordinary service interface without controlling instance identity, timing or cleanup? Inspect actual call sites and tests for duplicated lifecycle policy or change propagation.\n4. Check that the real problem isn't an unsatisfied scope or missing resource release: **DI-004** covers captive instances and **DI-005** covers never-released owned resources. **DI-002** addresses a loader mandating uniform constructors; **AR-009** covers unnecessary speculative factory abstraction where no real activation concern exists.\n5. Do not classify every injected factory or lazy value as a bug. Confirm an **implementation detail that could be hidden from this consumer** and a concrete or credible maintenance risk.",
    remediation:
        'Where the consumer just invokes behavior, inject the behavior contract and hide lazy creation or short-lived resource ownership behind a correctly scoped proxy or adapter assembled at composition. Use a cohesive use-case service for runtime selection when it genuinely belongs to the request, rather than returning an implementation that the caller must wire/dispose. Encapsulate multiple underlying services in a composite only when the consumer needs the composite operation, not independent control of members. Where the consumer truly owns a new resource (e.g. explicit transaction or streaming session), expose an appropriately named lease/factory contract with clear ownership and failure semantics. Test operation behavior and composition separately.',
    exceptions:
        "Factories are legitimate for creating domain entities, opening explicitly consumer-owned sessions, dynamic plugin selection, per-request scopes or distinct objects whose identity is part of the business contract. Laziness can be an intentional consumer-visible API for memoized computation. Collections of collaborators may be necessary when the **consumer's own responsibility** is to aggregate or sequence them. Disposal methods belong in abstractions whose contract intentionally transfers ownership of a disposable resource. The source's strong preference for hidden service lifetimes is a design heuristic, not a prohibition on such APIs across all programming paradigms.",
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
