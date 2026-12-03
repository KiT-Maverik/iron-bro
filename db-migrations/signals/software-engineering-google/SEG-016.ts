import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-016.md (original ID SEG-016). */
const signal = {
    slug: 'stale-compute-resource-reservations-hide-capacity-risk',
    name: 'Stale Compute Resource Reservations Hide Capacity Risk',
    summary:
        'Long-lived workload resource requests or limits no longer match measured demand or required headroom, creating avoidable disruption or overreservation.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A deployed service retains manually configured CPU, memory, replica or capacity reservations after its actual resource usage and demand have materially changed. Underreported requests can lead to density decisions that leave insufficient headroom for spikes, node loss or new releases; excessive reservations can waste capacity and obstruct placement. The defect is a **demonstrated mismatch between operational demand and declared scheduling assumptions**, not simply fixed values in a deployment manifest.',
    consequences:
        '- OOM terminations, throttling or cascading availability failures occur when scheduler commitments no longer reflect realistic peak and failover demand.\n- Unnecessary overreservation inflates capacity costs or prevents otherwise feasible scheduling.\n- Periodic releases silently consume safety margins until a moderate incident exceeds the remaining capacity.',
    detection:
        '1. Locate the active workload manifests, infrastructure-as-code definitions, autoscaling policies, resource requests/limits, replica assumptions and safety headroom targets.\n2. Compare those declared requirements with representative measured memory/CPU use, load trends, burst profiles, failover scenarios and performance SLOs. Account for startup peaks and background jobs; do not use one unrepresentative sample as proof of inadequate sizing.\n3. Identify a concrete resource/scheduling mismatch with plausible operational consequences: e.g., normal peak memory plus expected failover headroom exceeds an enforced limit or a request chronically exceeds safe capacity planning.\n4. Check whether vertical/horizontal autoscaling, managed-platform profiling, admission controls or intentional guaranteed allocation already compensate for the static values. A workload without production metrics supplies an investigation lead, not a confirmed diagnosis.\n\n**Overlap:** AR-023 concerns selecting a framework/runtime with an avoidable cost beyond platform constraints; AR-033 concerns a measured shared datastore scaling bottleneck; CI-012 concerns build-cache performance. SEG-016 concerns _workload resource reservation drift_ even when application code and datastore architecture are sound.',
    remediation:
        'Measure representative capacity requirements, adjust CPU/memory reservations and replica policy based on observed load and required failure margin, and evaluate managed rightsizing/autoscaling where it fits the workload. Add alerting or review when resource usage departs materially from configured budgets. Verify updated settings through load or failover scenarios instead of merely increasing limits without addressing capacity.',
    exceptions:
        'Predictable small services, constrained hardware or intentionally overprovisioned latency-sensitive systems may justify stable manual requests. Sparse or infrequent spikes may be covered by known external capacity policy; cost and safety trade-offs should be explicit. Fully automated rightsizing is not required, and a high utilization number alone does not prove a risk.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
