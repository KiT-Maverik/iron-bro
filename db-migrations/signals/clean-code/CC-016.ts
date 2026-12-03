import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-016.md; database identity is allocated on import. */
const signal = {
    slug: 'unprotected-concurrent-state-transition',
    name: 'Unprotected Concurrent State Transition',
    summary:
        'A shared mutable state change relies on an assumed lack of concurrent updates despite supported overlapping execution.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'database'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Multiple threads, requests, workers, or transactions can read or change the same logical state, but a multi-step update lacks the synchronization or atomicity required to preserve its invariant. The implementation assumes updates will not overlap, even though concurrent execution is part of the supported environment. This is a specific G26 precision failure, not a demand to add locks to all code.',
    consequences:
        '- Lost updates, double spending, duplicate allocations, stale reads, and inconsistent derived state occur under overlap.\n- Retry behavior can duplicate side effects or conceal race conditions.\n- Tests with serialized execution pass while the production workload violates invariants.',
    detection:
        "Chapter 22's 2025 update describes concurrent game joins assigning duplicate roles or exceeding a six-player cap when clients read and write through an eventually consistent DynamoDB workflow. Trace the *actual invariant* (capacity and unique role assignment) and whether a conditional write, transaction, serialized owner or later single-admin assignment guarantees it. The shared-design example instead permits a narrowly scoped element lock with suitable transactional isolation, while a card-game example intentionally accepts duplicates as recoverable gameplay. **Do not report eventual consistency alone** when the domain explicitly tolerates and resolves conflicts.\n\nChapter 8's `LineCounter` example shows that private mutable static fields can make the public operation appear side-effect-free in a single-threaded context while permitting overlapping calls to race in a multithreaded runtime. Determine whether the state is scoped per call/instance or shared across concurrent invocations, and verify a real conflicting interleaving; private visibility alone does not make shared state thread-safe. \nLocate read-modify-write sequences, uniqueness checks followed by inserts, inventory or balance updates, and shared in-memory caches. Establish whether two supported operations can overlap and which invariant they share. Determine whether database isolation, unique constraints, atomic operations, locks, transactions or optimistic version checks already enforce that invariant. Inspect multi-method sequences on thread-safe containers and iterators, and trace whether every caller uses exactly the same lock and correct lock scope; client-based locking can fail when just one caller omits the protection. Construct an interleaving that would violate it and, where feasible, reproduce with a controlled concurrency test. **Confirm** a reachable unsafe interleaving; concurrency by itself is not a defect.\n\nThe circular-buffer debugging story in *The Clean Coder* (Chapter 4, pp. 66–68) shows queue state observed differently by application code and interrupt handlers. For a comparable shared queue, inspect producers/consumers' index, capacity and visibility invariants, then prove a legal interleaving or stale observation could violate them; an interrupt handler or ring-buffer implementation alone is not a defect.",
    remediation:
        'Prefer the narrowest appropriate atomic primitive or database guarantee: one atomic update, a uniqueness constraint, a transaction with suitable isolation, an optimistic version check, or a correctly scoped lock. Prefer a server-owned atomic method (for example, `putIfAbsent` or `getNextOrNull`) where it protects the entire logical operation and removes repeated caller-locking obligations; an adapter can provide that boundary when a third-party type cannot change. Make retries idempotent when required, use deterministic lock ordering, and test the critical interleavings. Avoid lock-based changes that introduce deadlocks or make correctness contingent on a single process when state is distributed.',
    exceptions:
        "Immutable data, actor ownership, single-thread event loops without reentrant shared mutations, serialized queues and storage backends with proven atomicity can make extra synchronization redundant. Choose the actual consistency level the domain requires; eventual consistency can be intentional with explicit conflict handling.\n\n**Clean Architecture source note:** Robert C. Martin, *Clean Architecture*, Chapter 6 (supplied PDF pp. 58–59). The segregation-of-mutability example isolates state-changing operations and protects their critical updates. This supports the existing concurrency-invariant signal; mutation or concurrent execution alone is insufficient to diagnose an unsafe state transition. The book's suggested immutable/mutable split is a possible remediation, not a mandatory architecture.",
    supportingPublications: [
        'code-complete-2e',
        'clean-code-1e',
        'clean-code-2e',
        'the-clean-coder',
        'clean-architecture',
        'ub-mode-guide-rev-3da62bf',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
    'clean-architecture',
] as const satisfies readonly SignalSetSlug[];
export default signal;
