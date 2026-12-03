import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-009.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-one-intended-shared-dependency-is-assembled-as-independent-instances',
    name: 'One Intended Shared Dependency Is Assembled as Independent Instances',
    summary:
        'Separate registration or composition paths construct different instances of a collaborator whose actual consumers must share one identity or coordinated state within a scope.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['dependencies', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Two or more supported paths in one application scope independently construct or register a dependency whose correctness depends on its consumers using **the same instance or coordinated scoped identity**. A component nominally registered as a singleton under one service interface may be registered again under another service interface with a separate singleton factory, or parallel application/service-provider builds may each maintain their own cache. Consumers then see disconnected instances despite a documented expectation that the collaborator is application-wide or operation-wide.\n\nThe problem is **a torn shared identity**. It differs from a short-lived dependency held for too long: here the intended shared instance is duplicated, and its consumers no longer observe a single state or coordinated resource.',
    consequences:
        '- One service mutates a cache, registry, state machine or in-memory subscription set while another observes an unrelated instance and misses that state.\n- Competing singleton instances can each start timers, workers or connections even though only one should own the resource.\n- Tests that resolve consumers from one registration path miss the discrepancy present when multiple roots, interfaces or providers are combined.',
    detection:
        "**Registration identity is container-dependent (van Deursen & Seemann, Chs. 13–15):** In the book's Autofac and MS.DI examples, two independently cached singleton registrations for the same implementation produce two instances, while a single registration exposed under multiple service types (or an alias forwarding to one registration) can preserve identity. The 2019 Simple Injector example explicitly deduplicates registrations for the same implementation. Check the actual container, version, registration APIs and resolved references; repeated registration syntax alone is not proof of torn identity.\n\n1. Establish **why identical instance identity is a real requirement** within the relevant request, worker or application boundary: shared mutable policy, subscription registry, coordinated connection state, unique worker ownership or explicit singleton contract. A type name or `Singleton` annotation by itself is not enough.\n2. Trace registrations and factories across interfaces, registration modules, child containers, independently built service providers and handwritten composition roots. Identify all creation and caching paths for the same logical collaborator, including different registrations of the same implementation type.\n3. Verify whether each path resolves the same underlying object reference or a legitimately separate instance. Use a focused identity test or trace relevant resource handles under a production-like composition path.\n4. Establish a concrete consistency, coordination, resource or maintenance consequence of the divergence. Independent stateless instances that only perform pure work are not inherently problematic.\n5. Distinguish **DI-004** (a short-lived resource retained by a longer-lived owner), **DI-005** (a disposable instance left unclosed), **AR-015** (duplicated _definitions of a fact_ rather than instance identity) and **DI-008** (an unresolvable graph). Prefer the specific cause when multiple symptoms coexist.",
    remediation:
        'Select one intentional owner and scope for the shared instance; expose one owning registration, or forward multiple service contracts to the same preconstructed or scope-cached instance. Avoid constructing parallel root providers merely to resolve registration-time dependencies. In manual composition, assign the instance once and reuse it through the intended scope. Test consumer identity where identity is part of the contract, along with disposal and restart semantics. Do not convert unrelated services into global singletons simply to eliminate multiple allocations.',
    exceptions:
        'Multiple stateless service instances are often correct even when the framework calls them singleton within different application hosts. Separate tenants, independently deployed services, test fixtures, plugins or worker processes may deliberately require distinct copies of a component. A functionally equivalent immutable service often needs no shared instance identity. Only report when an **actual shared-identity guarantee** is required and independent assembly violates that guarantee.',
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
