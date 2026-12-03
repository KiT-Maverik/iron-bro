import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'unbounded-pending-work-accumulation-under-overload',
    name: 'Unbounded Pending Work Accumulation Under Overload',
    summary:
        'A service continues accepting expensive requests into an effectively unbounded queue after its processing capacity is exhausted.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An ingress, worker or dependency pool enqueues incoming work without a practical admission bound or deadline. Once processing rate falls below arrival rate, backlog and memory grow while already-expired work consumes capacity.`,
    consequences: `- Tail latency, memory use and recovery time rise with an overloaded queue.
- Useful requests can be starved by stale tasks and retries.`,
    detection: `- Compare end-to-end offered demand with the **smallest downstream concurrent capacity**, not only the upstream application thread count. The same request pool can appear idle on CPU while a relatively tiny external scheduler or connector accumulates far more waiting work than it can serve; check protected admission and recovery from overload.
- Compare the maximum upstream concurrency and expensive-operation mix against the bottleneck's sustainable throughput. A frontend/back-end ratio that appears balanced in two-node QA may allow production frontend traffic to overwhelm the downstream service; exercise surge and recovery rather than merely normal loads.
- Trace queue capacities, request concurrency, deadline propagation and overload responses across gateway, handlers and workers.
- Observe backlog, task age, resource consumption and processing rate during controlled load beyond steady-state capacity.
- Distinguish deliberately durable offline queues with bounded retention and designed backlog recovery from uncontrolled synchronous request queues.`,
    remediation: `- Use bounded admission control, load shedding, concurrency limits and early clear overload responses; expire or cancel work that has exceeded its deadline.
- Preserve fairness/priority for high-value work and coordinate retry budgets with clients.`,
    exceptions: `- A deliberately durable asynchronous job queue may accumulate backlog as part of its SLA if its storage, recovery and age limits are explicit.`,
    supportingPublications: [
        'agent05-aws-builders-library-using-load-shedding-to-avoid-overload-hwi9br',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-amazon-aws', 'release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
