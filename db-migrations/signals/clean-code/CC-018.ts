import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-018.md; database identity is allocated on import. */
const signal = {
    slug: 'unenforced-temporal-operation-dependency',
    name: 'Unenforced Temporal Operation Dependency',
    summary:
        'An API requires operations in a particular order but lets callers invoke later steps without a visible prerequisite or a safe guard.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An operation is valid only after another operation has produced or established necessary state, but the interface and implementation leave that sequence invisible or easy to violate. For example, a workflow expects gradient preparation before spline processing but exposes both calls without communicating the prerequisite. The smell is **an unsafe, undocumented call order**, not every staged workflow.',
    consequences:
        '- Callers can trigger failures that depend on prior calls or hidden mutable state.\n- Parallelism, retries, and new entrypoints can execute steps out of order.\n- Unit tests that always use the happy-path sequence may miss the illegal states.',
    detection:
        "**Weaved-aspect initialization (van Deursen & Seemann, Ch. 11):** A compile-time interception attribute that reads a static, mandatory breaker/authorization provider may require a separate startup step to populate it before any intercepted method executes. Confirm a supported execution path where this prerequisite is missing or hidden; property injection and global static configuration can have the same order-dependent failure. If the real risk is cross-request override or shared mutable provider, report **CC-048** instead; if the required collaborator is dynamically located through an unrestricted resolver, prefer **DI-001**.\n\n**DI initialization example (van Deursen & Seemann, Chs. 4–5):** A required service supplied only through a writable property can be absent at first method call, or replaced while the consumer is active. A registered service fetched later can similarly depend on a hidden startup-order precondition. Verify a reachable failure or invalid state for a *required* collaborator; a local non-null default, validated initialization phase, genuinely optional plugin hook or guarded lifecycle may make setter-based configuration sound. When the core problem is an unbounded service lookup concealing required collaborators, report **DI-001** rather than both signals.\n\nThe appendix's `PrimeGenerator` dispute supplies a different temporal precondition: an ostensibly simple predicate relies on `candidate` being **monotonically non-decreasing across repeated calls** because deeper helpers update stored multiples. Verify whether the API truly promises independent calls, and whether a caller may reuse it with decreasing values; a private helper used only by a visible, guarded increasing loop need not be a defect. Prefer explicit ownership or a guarded contract when non-obvious call history can cause wrong behavior, and do not automatically report both this signal and `CC-045` for the same hidden state dependency.\n\nChapter 22's resource-loading example allows a design to render before icon initialization has begun, leading to missing icons until a reload. The repair moves initialization to a parent provider so consuming UI runs only when resources are ready. Confirm a reachable readiness race in a supported render path before reporting; having an asynchronous provider alone or a documented loading state is not a defect.\n\nChapter 8 of the second edition reframes a *side effect* as any state change that outlives a function and explains how resource acquisition/release and shared-state mutations establish temporal ordering dependencies. Chapter 7 illustrates that functions can **appear pure at an appropriate external boundary** even while using internal mutable state. Investigate whether required order and externally observable effects leak across the intended API boundary; internal mutation or a documented atomic `pop()` alone is not a finding. \nList the preconditions and postconditions of sequential operations and inspect their method signatures, state ownership, validators, and representative callers. Confirm that a supported caller can invoke a later step with missing prerequisites and that it produces incorrect behavior or a confusing failure. Check whether a state machine, opaque typed result, runtime guard, transaction or explicit orchestration already enforces the order. Distinguish from RG-RT-016 (an unstated *input value* read from ambient state), CC-003 (ambiguous mutation through output arguments), and RG-CS-020 (reliance on another object's internals).",
    remediation:
        "Express dependencies through explicit intermediate results or staged types so that the next step requires the previous step's output when practical. Otherwise centralize the orchestration behind one operation or validate lifecycle transitions with clear error results. Make reset and retry behavior explicit; add tests for out-of-order calls, partial failure and restart. Preserve a simple API when callers are not meant to coordinate intermediate phases.",
    exceptions:
        'Deliberately low-level state-machine APIs, transactional protocols, lifecycle hooks and performance-critical streaming routines may expose separate steps. Clear typed/runtime guards and documented caller responsibility can make this safe without collapsing every step into a single method.',
    supportingPublications: [
        'clean-code-1e',
        'clean-code-2e',
        'dependency-injection-principles-practices-patterns',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-1e',
    'clean-code-2e',
    'dependency-injection-principles-practices-patterns',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
