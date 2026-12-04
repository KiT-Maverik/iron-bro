import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-039.md; database identity is allocated on import. */
const signal = {
    slug: 'unbounded-concurrent-work-exhausts-shared-resources',
    name: 'Unbounded Concurrent Work Exhausts Shared Resources',
    summary:
        "Requests or jobs spawn workers or acquire pooled resources without an effective bound matched to the workload's capacity and overload policy.",
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Each incoming request, message or job starts a new thread, task, coroutine, connection or other costly unit of concurrent work without effective concurrency or queue bounds. Under realistic bursts, the implementation can exceed CPU, memory, connection pool, file descriptor or downstream service budgets. Appendix A's thread-per-request server improves a small throughput test but has no capacity limit. The issue is **unbounded in-flight work relative to finite resources**, not the absence of a thread pool in every program.",
    consequences:
        '- Resource exhaustion, excessive context switching, queue growth or latency amplification can make a service unresponsive.\n- One overloaded dependency can retain waiting workers and cascade failures into unrelated operations.\n- Requests may time out while continuing to consume resources or produce duplicate work after retries.',
    detection:
        "Chapter 22's producer-consumer model uses a bounded queue as an explicit capacity boundary: producers must wait for free space, consumers for available work. Check real queue bounds and overload semantics at ingress and downstream; a bounded durable buffer with designed recovery is not a resource-exhaustion smell merely because it can accumulate pending work.\nTrace accepted work from the ingress boundary to the worker/executor/queue and downstream connection pools. Find actual limits on in-flight execution, queue depth, admission, buffering, deadlines and fan-out per request. Estimate load from documented traffic, finite resource counts, peak bursts and measured resource use; confirm a credible path where outstanding work grows beyond limits. Inspect what happens when the queue is full or a downstream call stalls. Distinguish from **SE-015** (abuse-oriented rate limiting), **CC-038** (circular wait), and **CI-005** (unnecessary serialization of independent CI jobs). A task API that schedules unlimited logical tasks on a truly bounded backpressured worker pool may already be safe.",
    remediation:
        'Set workload-appropriate bounds for in-flight work and queues using established executor pools, semaphores, concurrency-limited schedulers or backpressure. Define overload behavior: bounded waiting, explicit rejection, shedding, prioritization or controlled retry. Propagate cancellation and deadlines; account for connection pools and downstream quotas when tuning worker counts. Load-test against expected bursts and failure conditions before declaring a particular limit sufficient.',
    exceptions:
        'Small batch jobs with a provably bounded input set, environments with strict upstream concurrency limits, and lightweight event-loop tasks with explicit downstream backpressure may not require local pooling. An unbounded queue can be an intentional durable buffer when retention, disk budgets and recovery guarantees are designed and monitored.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
