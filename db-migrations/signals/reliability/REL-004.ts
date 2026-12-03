import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-004.md. No database-managed fields. */
const signal = {
    slug: 'independent-critical-workloads-share-an-unprotected-failure-domain',
    name: 'Independent Critical Workloads Share an Unprotected Failure Domain',
    summary: 'A noncritical or bursty workload can exhaust shared capacity needed by a more critical capability.',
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
        'Distinct consumers or transaction classes compete within the same unbounded execution, connection, memory or service capacity. A burst, hang or expensive request class in one workload can starve another that must remain available under the stated product requirements.',
    consequences:
        '- An optional feature, promotion, tenant or background workload causes loss of essential transactions.\n- Fault propagation makes recovery and capacity allocation unpredictable.',
    detection:
        "- Test whether a dependency-specific workload can be disabled or rejected **without interrupting the essential transaction path**. The case study isolates a scheduling integration behind a separate resource pool; a deliberate degraded response is safer than exhausting shared processing capacity. Evaluate whether independently controllable admission is justified, rather than requiring a universal feature-toggle mechanism.\n- For untrusted parsers, transformations or decompression, verify not only per-task memory/CPU limits but the aggregate maximum concurrency. Ten 'bounded' parser workers can still starve unrelated traffic if all consume their ceilings in one shared pool. Confirm that the important workload has a justified separate service budget and that it lacks an effective isolation or admission control; otherwise this is a capacity trade-off, not a defect.\n- Map high-priority and low-priority workloads to the actual shared pools, routes, workers and downstream bottlenecks. Confirm a meaningful availability or priority requirement that one workload should survive another's degradation.\n- Inspect concurrency controls, quotas, per-tenant/feature partitions, admission limits and overflow behavior. Use load or fault tests that saturate one workload and check whether others remain serviceable.\n- Do not infer missing bulkheads from shared infrastructure alone; prove that isolation is required and absent in the actual bottleneck.",
    remediation:
        '- Apply proportional bulkheads where they protect a justified boundary: separate concurrency quotas, reserved capacity, pool partitioning, workload classes or service instances. Couple task-local resource ceilings with aggregate concurrency/admission constraints where workload expansion can multiply total demand.\n- Account for utilization loss and operational complexity. Combine isolation with deadlines, load shedding and downstream safeguards when appropriate.',
    exceptions:
        '- Sharing capacity may be more efficient and safe for homogeneous or low-risk workloads. Hard partitioning can strand capacity and worsen aggregate throughput.',
    supportingPublications: ['secure-by-design', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design', 'release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
