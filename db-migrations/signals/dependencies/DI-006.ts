import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-006.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-thread-local-dependency-mistaken-for-request-or-operation-scope',
    name: 'Thread-Local Dependency Mistaken for Request or Operation Scope',
    summary:
        'A non-thread-safe service is cached by worker-thread identity even though supported asynchronous tasks or requests can move between threads and share pooled workers.',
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
        "A request-, transaction- or operation-specific dependency is allocated and cached in thread-local storage, a per-thread container scope, or an equivalent thread-affine cache **as though a worker thread uniquely identified the logical operation**. In asynchronous or thread-pooled execution, a task may resume on a different thread while a worker simultaneously begins a second request. The two requests can then reuse the same cached non-thread-safe context, or one operation can continue using a resource associated with a different request's execution.\n\nThe problem is a **scope-identity mismatch**, not simply using a thread-local variable.",
    consequences:
        '- Independent requests unexpectedly share sessions, ORM contexts, transaction state, mutable caches or identity-scoped data.\n- Concurrency bugs arise when the first request resumes on another worker yet still holds the resource reused by a new request on the original thread.\n- Thread-pool reuse can retain resources for much longer than a request and makes teardown time unpredictable.\n- Sequential local tests often pass while production asynchronous overlap reveals the defect.',
    detection:
        '1. Locate `ThreadLocal`, `[ThreadStatic]`, thread-ID keyed maps, per-thread DI lifestyles or thread-affine registries used for resources whose actual lifecycle is documented as request/task/transaction scoped.\n2. Identify async boundaries (`await`, event loops, worker pools, coroutine scheduling or framework dispatcher hops) and verify whether supported logical operations can move between workers or worker threads can be reused for multiple operations.\n3. Trace **resource identity** across at least two overlapping operations. Determine whether the same mutable resource can be accessed by both, or whether an operation uses a stale thread-bound resource after continuation on another worker.\n4. Confirm actual sharing, thread-safety requirements and release ownership. A thread-local cache for a pure stateless helper, or a true single-thread-affine native API used only by its owning scheduler, is not sufficient evidence.\n5. Distinguish **DI-004** (generic captive lifetime mismatch) and **CC-016** (generic unsynchronized state mutation): use this signal when the actionable underlying cause is specifically **thread lifetime substituted for logical operation lifetime**.',
    remediation:
        'Create an explicit scope at the true request/operation boundary; supply resources through that scope and release them when the logical operation finishes, independent of which worker executes each continuation. Use framework-provided async-context-scoped resolution if it really follows the logical operation, and verify propagation/cancellation semantics. Where a resource is genuinely thread-affine, pin execution to its owning thread or marshal access through a controlled scheduler rather than sharing it as a general-purpose request dependency. Add overlap and worker-switch tests or resource-identity traces.',
    exceptions:
        'Thread-local state is appropriate for truly thread-scoped deterministic algorithms, isolated scratch buffers, or APIs that explicitly require and enforce same-thread access. An asynchronous logical context (`AsyncLocal`, task context, request context) is **not inherently the same as physical thread-local storage**; it may be the correct mechanism when its propagation and cleanup are guaranteed. A worker-bound resource correctly owned by an isolated dedicated thread need not be injected as a request-scoped object.',
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
