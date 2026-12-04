import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-004.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-short-lived-dependency-captured-by-a-longer-lived-consumer',
    name: 'Short-Lived Dependency Captured by a Longer-Lived Consumer',
    summary:
        'A singleton or otherwise long-lived object retains a collaborator whose intended request, transaction or operation scope has already ended.',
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
        'A composer, container registration, factory, object field, or callback closure retains a dependency **beyond the effective scope for which that dependency was created**. A common case is a singleton service capturing a request-scoped database session or user context. The captured object becomes a _Captive Dependency_: its practical lifetime is extended to that of the long-lived consumer, despite request isolation, disposal, or thread-safety expectations.\n\nA nominal `singleton` or `scoped` label alone is insufficient: trace **effective instance identity and ownership** across the entire transitive object graph, including manually cached values and closures.',
    consequences:
        '- Users, requests, tenants or tasks may accidentally share state that was meant to be isolated.\n- A non-thread-safe context, session or transaction may be accessed concurrently or after release, causing inconsistent reads, failures or data corruption.\n- Expensive resources are retained too long, and configuration or user identity may become stale across operations.\n- Tests that create one request or one graph at a time miss cross-request interaction and concurrency defects.',
    detection:
        "**Container-specific scope check (van Deursen & Seemann, Chs. 13–15):** In Autofac or MS.DI, an injected transient normally survives as long as its consumer, so a singleton capturing a transient **can be intentional** when that instance is safe and stateless. Simple Injector's diagnostic examples intentionally warn more aggressively. Do not infer defect from the word `transient`; inspect the resource's actual thread safety, user/tenant data, disposal and expected logical lifetime. Where supported, enable lifetime/scope validation, and check whether root-provider resolution promotes scoped services or disposable transients beyond an operation's end. Framework defaults differ across versions and host configurations.\n\n1. Inspect DI scope registrations, container factories, application-level caches, static fields, singletons and long-lived background workers. Trace dependencies **transitively**, rather than checking only direct constructor parameters.\n2. Establish the expected lifetime of each relevant dependency from framework/library contracts, transaction boundaries, request identity and ownership rules. Check whether an instance is safe to share concurrently, whether it embeds tenant/user state, and whether it is already disposed when reused.\n3. Show a supported path where a longer-lived consumer stores a shorter-lived instance or uses a factory that resolves the instance once and caches it. Distinguish a provider that safely creates a new per-operation scope on each use.\n4. Inspect tests/usage for overlapping requests, consecutive tenants, scope completion and container diagnostics. Report a demonstrated or credible **lifetime mismatch**, not merely different scope labels.\n5. Distinguish **DI-005** (owned disposable resources are never released) from captivity (resources are retained or reused past their intended scope), **CC-062** (two teardown owners can release the same resource), and **DI-006** (thread-local resource identity is mistaken for logical request identity). Do not report three findings for one evidenced cause.",
    remediation:
        "Align dependent and consumer scopes at an intentional composition boundary: shorten the owner's lifetime, safely promote a genuinely thread-safe/stateless collaborator where appropriate, or inject a narrow scope-aware factory that creates and releases independent operation scopes when required. Never inject a request-specific context into a truly process-wide singleton merely to avoid repeated construction. Validate scope graphs at startup where supported and test sequential and concurrent requests with different identities.",
    exceptions:
        "Immutable, stateless and thread-safe services can legitimately be shared across requests even if originally registered transiently. A singleton may safely depend on a provider/factory that creates **new correctly scoped instances per operation**, or on a documented immutable snapshot. Async context propagation and container-managed proxies can correctly preserve logical scope without extending an actual request resource's lifetime. Flag the actual unsafe retention or reuse, not a chosen scope keyword.",
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
