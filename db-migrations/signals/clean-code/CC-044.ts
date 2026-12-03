import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-044.md; database identity is allocated on import. */
const signal = {
    slug: 'concurrency-introduced-without-workload-specific-performance-evidence',
    name: 'Concurrency Introduced Without Workload-Specific Performance Evidence',
    summary:
        'Additional parallel workers are used to fix latency or throughput without verifying an I/O-wait opportunity, CPU capacity or bounded resource trade-offs.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A system adds threads, workers or concurrent requests as a presumed optimization although the bottleneck may be CPU-bound, serial-dependent or already constrained by a shared pool. The original performance problem and the new overhead are not measured for supported workloads. The book contrasts I/O-bound work, whose waiting can be overlapped, with CPU-bound work where more threads on the same available processing resources may not improve throughput. The smell is an **unverified and consequential concurrency trade-off**, not the use of parallelism itself.',
    consequences:
        '- Scheduling, coordination, memory and locking overhead can reduce performance without improving the constrained critical path.\n- Increasing fan-out may move the bottleneck into database connection pools or external API quotas.\n- Extra concurrent components expand the space of race, timeout and shutdown failure modes without demonstrated value.',
    detection:
        'Chapter 22 distinguishes an I/O-bound multi-site aggregator that can overlap waits from CPU-bound work constrained by available processors. Concurrency may also be chosen for responsiveness or modular structure. Verify the claimed goal, workload shape and resources instead of assuming that more threads always improve throughput or that every concurrent program requires a measured speedup.\nIdentify the explicit performance objective and current baseline: throughput, latency distribution, CPU saturation, wait time, queue depth or cost. Determine whether work units are independent and which portion is I/O-bound versus CPU-bound. Inspect the concurrency design, actual cores, worker count, request fan-out and downstream limits. Compare representative measurements before/after and check non-performance benefits such as responsiveness or fault isolation. **Confirm** a material mismatch or lack of evidence for a consequential implementation choice; the mere absence of a benchmark in a tiny project is not itself a defect. Distinguish from **CC-039** (resource exhaustion from unbounded fan-out) and **CI-005** (CI workflow serialization).',
    remediation:
        'Profile the bottleneck and benchmark a suitable range of worker/queue configurations under representative resource budgets. Bound concurrency and tune separately for wait-heavy I/O and CPU-heavy tasks. Prefer keeping simple serial execution if parallel overhead outweighs benefits, and preserve parallelism where it supports justified responsiveness or isolation goals. Measure correctness, tail latency, cost and failure rates, not only peak throughput.',
    exceptions:
        'Concurrency may be inherent to asynchronous user interaction, pipelined work, real-time requirements or distributed workloads even without a claimed raw speedup. CPU-bound work can benefit from genuinely available additional cores or processes. Do not mandate benchmarks for every lightweight concurrent API when the design is already a supported platform convention.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
