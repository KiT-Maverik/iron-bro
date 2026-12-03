import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'chatty-cross-process-boundary',
    name: 'Chatty Cross-Process Boundary',
    summary:
        'One logical operation performs avoidably many synchronous crossings of a justified process or network boundary, adding measurable latency, failure exposure or orchestration cost.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An otherwise justified local-process or network-service boundary is crossed repeatedly for fragments of **one logical operation**, where each call requires serialization, scheduling, IPC, network transport or failure handling. The interaction is shaped like cheap in-process method calls, despite a much more expensive physical boundary. The defect is **avoidable interaction granularity**, not the use of microservices, multiple processes, RPC, or a specific request count.

For example, constructing one business result by issuing one synchronous remote call per field or record can impose serial network round trips even when the consumer needs a coherent batch or aggregate.`,
    consequences: `- End-to-end latency and tail latency accumulate from repeated cross-process round trips; serialization, context switching and connection overhead can dominate actual business processing.
- Each additional synchronous exchange creates another point for timeout, retries, partial failure and inconsistent intermediate results.
- End-to-end tests and operations become harder to diagnose when one use case spans many small exchanges.`,
    detection: `1. Select a user-visible or batch **operation** and trace it across process/service boundaries. Count the calls and characterize the dependency chain: sequential or parallel, synchronous or asynchronous, payload sizes, and actual per-boundary latency/failure behavior.
2. Verify the boundaries are genuine IPC/network hops rather than ordinary function calls or a logical module interface within one address space. Use traces, logs, representative benchmarks or a reproducible request walkthrough when available.
3. Look for a concrete avoidable N+1 or fine-grained remote protocol: repeated reads for a set already known, one RPC per field, or a long request-response dependency chain that could preserve the same contract with fewer crossings.
4. Confirm a meaningful consequence in the target workload, and compare alternatives with batching, aggregate operations, local caching (subject to consistency), or redesigned conversation granularity. Do not assume a fixed number of calls always constitutes a problem.

Distinguish **CA-005** (the physical remote service boundary itself is unjustified), **CA-003** (dependency _cycles_ between independent components), and data-access N+1 queries within one process. Where removing a needless service boundary is the demonstrated root fix, report CA-005 rather than both findings.`,
    remediation: `If separate processes or services remain justified, redesign **cross-boundary** operations at use-case granularity: provide a batch/aggregate API, combine dependent lookups where domain ownership permits, reduce unnecessary request-response turns, or cache stable data under an explicit freshness/consistency contract. Prefer local, appropriately cohesive composition inside each process while maintaining narrow, stable public contracts. Validate the new protocol with correctness, compatibility, latency, timeout and failure-path tests.

Avoid moving critical consistency decisions into clients, creating excessively broad batch endpoints, or turning asynchronous workflows into fragile synchronous transactions just to reduce the call count.`,
    exceptions: `Remote calls can be appropriate for independently owned trust domains, required transactional boundaries, streaming, rate-limited services, resource isolation or event-driven workloads. A few tiny IPC calls may have negligible cost relative to computation, while batching may require unacceptably large payloads or weaken isolation. Low-latency local IPC is not equivalent to a high-latency geographically distributed network. Do not turn the book's general warning about chattiness into a fixed call-budget rule.`,
    supportingPublications: ['clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
