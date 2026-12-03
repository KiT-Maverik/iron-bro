import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-003.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-unresolvable-mandatory-dependency-cycle-in-object-composition',
    name: 'Unresolvable Mandatory Dependency Cycle in Object Composition',
    summary:
        'Implementations form a cycle of required construction-time dependencies that the application composer cannot instantiate without an invalid initialization workaround.',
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
        'Two or more concrete implementations require each other, directly or transitively, **before they can be constructed**: an implementation of `IA` requires `IB`, whose selected implementation requires `IA`. Although code may compile and package imports may be acyclic, the configured runtime **object graph** has no valid construction order. A DI container may reject it during validation/resolution; a handwritten composer may recurse indefinitely or create partially initialized objects.\n\nThe meaningful defect is an unresolvable cycle among **required object-creation dependencies**, not mutual communication between objects or a cycle in a package release graph.',
    consequences:
        '- Application startup, request activation, or plugin initialization fails when the affected graph is resolved; lazy activation can defer the failure to an uncommon path.\n- Property injection, mutable global registration, or incomplete placeholders used to hide the cycle can introduce unsafe initialization ordering and hard-to-test invariants.\n- The cycle can reveal unrelated responsibilities or collaborator contracts grouped in the same object, making focused changes difficult.',
    detection:
        "**Auto-registration self-cycle (van Deursen & Seemann, Ch. 15):** An assembly scan for all `INotificationService` implementers can accidentally include the composite that is supposed to wrap that sequence. Resolving the composite then requests a collection containing the composite itself, producing a recursive activation loop or stack overflow. Trace the _concrete selected registration graph_, not just the source import graph; exclude the composite/decorator itself from wrapped members or register implementation members separately. The 2019 MS.DI exception behavior is version-specific; the enduring defect is an unavoidable self-dependency, not an assumption that all current containers throw `StackOverflowException`.\n\n1. Identify a concrete application composition path: container registrations, provider bindings, factories and selected implementation types, including framework-generated activators.\n2. Build a directed **mandatory construction-dependency graph** from each selected implementation to its constructor-required collaborators and nested registrations. Detect a reachable strongly connected component, including factory callbacks that eagerly resolve their own consumer.\n3. Confirm the edges are required **at construction time**, not optional or explicitly deferred invocations. Attempt startup/configuration validation where supported; trace the actual resolver path and failure, not simply a pair of classes that use each other's interfaces.\n4. Examine the domain responsibilities of the cycle. A repository simultaneously providing user lookup, auditing and identity context can often be split into separate query and update interfaces or receive audited domain events, rather than requiring a late setter.\n5. **Do not duplicate CA-003 or CC-051** when the only evidence is a cycle between independently versioned packages. Those address source/build/release dependencies; this signal applies when the **runtime construction graph** is unsatisfiable, including within one package.",
    remediation:
        'Break the mandatory edge at the actual responsibility boundary: split a collaborator with multiple independent reasons to change; extract a narrowly owned service, stable callback, or appropriate domain event; or move coordination to an outer application service. Update registrations and construction tests to verify every supported root resolves. Only use deliberately deferred factories, proxies, or staged setter initialization where the domain truly requires it and initialization/readiness semantics are explicit and testable. Do not use property injection solely to conceal a design cycle.',
    exceptions:
        'Recursive algorithms, mutually referential domain entities created by an explicit aggregate factory, legitimate event callbacks, and late-bound interactions do not necessarily produce a mandatory constructor cycle. Certain proxy/actor frameworks deliberately create references before activation. A graph containing a cycle of _possible_ runtime calls is not the same as a cycle of **unavoidable construction-time prerequisites**. Prefer the actual graph and activation contract over a blanket prohibition against reciprocal references.',
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
