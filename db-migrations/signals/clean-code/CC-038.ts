import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-038.md; database identity is allocated on import. */
const signal = {
    slug: 'circular-resource-acquisition-can-deadlock',
    name: 'Circular Resource Acquisition Can Deadlock',
    summary:
        'Concurrent operations hold one exclusive resource while waiting for another in incompatible acquisition orders, making cyclic wait reachable.',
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
        'Two or more concurrently executable operations acquire exclusive locks, connection-pool slots, semaphores, transaction locks or other bounded resources, then wait for additional resources while holding what they already own. When acquisition paths can form a cycle, each participant may wait for another indefinitely. Appendix A illustrates the risk with two pools acquired in opposite orders. The signal concerns **a feasible circular wait with held resources**, not the mere presence of multiple locks or a timeout.',
    consequences:
        '- Requests and workers stop progressing, possibly exhausting all available service capacity.\n- Normal operation may pass tests until particular concurrency and pool-pressure conditions align.\n- Repeated retries or additional worker threads can amplify resource contention and mask the actual dependency cycle.',
    detection:
        'The second edition uses dining philosophers to explain cycles among resources and threads, and separately describes parent shutdown waiting on a child that never completes. Confirm **circular wait while holding exclusive resources** before diagnosing this signal: a blocked shutdown without a cycle is more specifically CC-040, and excessive waiting under priority scheduling is CC-041.\nList each shared exclusive resource, its capacity, acquisition and release points, and paths that can overlap. For every path, trace the order in which resources are held and subsequently requested. Construct a wait-for graph under a credible load; confirm a cycle can occur while all participants retain resources needed by others. Check whether consistent lock ordering, nonblocking acquisition, atomic resource ownership or a lock-free design actually precludes the cycle. **Timeouts and deadlock detection usually bound the duration or trigger recovery; they do not, by themselves, make a circular-wait schedule impossible.** Verify that every timed-out attempt releases all retained resources, aborts the transaction where necessary, and cannot leave dependent work stuck. A resource-acquisition cycle that is impossible under documented ownership or scheduling is not a finding. Distinguish from **CC-016** (lost updates/unprotected atomicity), **CC-039** (capacity collapse without a lock cycle) and **CC-040** (shutdown does not unblock waiting workers).',
    remediation:
        'Prefer a consistent acquisition order shared across all relevant paths when resource identity and ordering are known. Otherwise consider narrow critical sections, atomic acquisition, bounded try-lock with release and retry, or changing ownership to eliminate hold-and-wait. Test the problematic interleaving and failure recovery, including rollback or release on cancellation. Evaluate trade-offs: avoiding deadlock by immediate retry can create starvation or livelock.',
    exceptions:
        'Shared read-only resources, properly ordered acquisitions, immutable ownership and known single-thread execution may make multiple resources safe. Some distributed systems use bounded deadlock detection and transaction aborts instead of strict ordering; such designs are valid when they guarantee progress and recovery. Never mandate lock-order changes that silently alter transaction semantics.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
