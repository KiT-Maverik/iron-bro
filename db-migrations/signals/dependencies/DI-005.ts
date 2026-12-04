import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-005.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-owned-disposable-dependency-is-not-released-at-its-scope-boundary',
    name: 'Owned Disposable Dependency Is Not Released at Its Scope Boundary',
    summary:
        'A composition path fails to release an owned resource at its required scope boundary, either omitting teardown or retaining it until a much longer-lived container is disposed.',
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
        'An application entry point, DI container, service scope or custom composer creates a resource-owning implementation for a dependency graph but **fails to release it at the required scope boundary**. Teardown may be absent entirely: for example, a custom controller activator constructs a disposable data context, returns only the controller, and never tracks or closes the context. Alternatively, a disposable transient resolved repeatedly from a root provider may be tracked until application shutdown even though each instance was needed for only one operation.\n\nAn implementation may appropriately require disposal while its consumer-facing service interface does not expose `Dispose`/`Close`. The problem is **missing deterministic teardown by the actual owner**, not the absence of a disposal method on an abstraction.',
    consequences:
        "- Database connections, pooled contexts, file handles, sockets or subscriptions can remain outstanding longer than the resource's documented contract.\n- Resource pools may be exhausted, operational performance may degrade, and failures may emerge only under sustained request volume.\n- Incorrect release ordering may cause cleanup to use already-disposed dependencies and leave later resources unreleased.",
    detection:
        "**Root-provider retention (van Deursen & Seemann, Chs. 13 and 15):** Containers can retain **disposable transient instances** resolved from the root provider until root disposal, even though each request gets a new instance. Distinguish that from a normal scoped resolve/release sequence and from intentionally application-long instances. Verify the container's actual tracking behavior and whether the operation creates and closes a child scope on success, failure and cancellation; observe retained references or resource counts under sustained use. A root-resolved singleton is not itself a leak. A resource owned by the container should not be manually disposed by every consumer.\n\n1. Find the actual resource-creating paths in composition, registrations and factory callbacks. Record concrete instances with deterministic cleanup requirements from relevant library/runtime contracts (including asynchronous disposal where applicable).\n2. Trace every supported execution branch from creation through success, exception, cancellation and scope completion. Verify that an owner tracks the allocation and that a `finally`/`using`/`await using`, scope disposer, framework callback or container `Dispose`/release implementation **actually executes**.\n3. Check shared objects and pooled instances: releasing a graph is not equivalent to disposing every referenced object. Shared resources may need to survive the release of one consumer; privately owned resources should be released when their scope ends.\n4. Trace disposal dependency order where important. A dependent can require a collaborator while closing, so an owner generally must not close that collaborator prematurely.\n5. Avoid guessing leaks from `IDisposable` alone: check whether the creator transfers ownership, a framework already cleans up, or the library has a documented no-op/idempotent disposition.",
    remediation:
        'Bind resource acquisition to a definite owner and lifecycle boundary; let framework/container-managed scopes track owned resources when available. In handwritten composition, use explicit scope objects or `try/finally` (and async equivalents) to close privately owned dependencies on every exit path, generally in reverse dependency order. Document ownership transfer and pooled-release semantics. Add sustained-load and failure-path checks to verify cleanup without forcing consumers to learn concrete infrastructure lifetimes.',
    exceptions:
        'Borrowed/shared services are not to be disposed by each consumer; an owner may deliberately retain resources through a longer application scope. Some platform objects are cleaned up automatically by a documented lifecycle controller. Reference-counted or pooled resources may use `release` rather than physical destruction. This signal applies only when a specific owned resource requires teardown and no correct release path exists **at the required lifetime boundary**. **CC-062** is the distinct case of competing owners disposing the same resource twice; **DI-004** concerns captivity beyond intended scope.',
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
