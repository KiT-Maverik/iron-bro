import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-002.md. No database-managed fields. */
const signal = {
    slug: 'resource-pool-acquisition-can-block-indefinitely',
    name: 'Resource Pool Acquisition Can Block Indefinitely',
    summary:
        'A saturated connection, worker, lock or other bounded resource pool has no effective acquisition deadline.',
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
    problem:
        'A handler attempts to acquire a limited shared resource and can wait without an effective upper bound or cancellation path. Exhaustion of the pool leaves callers waiting indefinitely, independently of any network socket timeout.',
    consequences:
        '- One leak or stalled downstream operation can saturate request-handler concurrency and make healthy service routes appear unavailable.\n- Demand accumulates on the waiting side, hiding the original resource exhaustion and slowing recovery.',
    detection:
        '- During overload diagnosis, compare low CPU usage with active/waiting thread counts and pool checkout queues. If many request threads block waiting for an exhausted resource, server CPU can be idle while customers are completely unable to complete work; use thread/stack sampling and time-bounded checkout tests to establish the actual waiting condition.\n- Locate bounded pools, semaphore acquisition, mutex/lock waits and worker leases along live request paths. Examine acquire timeout, queue length, cancellation, ownership and release behavior.\n- Trace whether request deadlines bound _resource acquisition_ in addition to subsequent I/O. Test exhausted pools or a held lease, and verify waiting requests eventually fail or cancel.\n- Do not report an intentionally long wait merely because it has no local option if a reliable external deadline controls it.',
    remediation:
        '- Apply bounded, cancelable acquisition consistent with caller deadlines; fail or shed load when the pool cannot serve demand.\n- Fix the root holder/leak and instrument active/idle/waiting counts, acquisition latency and timeout reasons. Avoid unlimited pool expansion as a default fix.',
    exceptions:
        '- Batch workers with explicit, finite operational wait budgets and asynchronous workflows may tolerate longer waits. Externally enforced deadlines can satisfy the requirement.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
