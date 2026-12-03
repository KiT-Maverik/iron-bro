import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-008.md. Historical RI-OB-008 is not a database key. */
const signal = {
    slug: 'observability-capacity-critical-resource-saturation-lacks-diagnostic-metrics',
    name: 'Capacity-Critical Resource Saturation Lacks Diagnostic Metrics',
    summary:
        'A service can exhaust worker or connection-pool capacity without exposing usage, backlog, wait time or saturation evidence.',
    source: 'ai',
    category: SignalCategoryCode.OBS,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Critical bounded resources such as workers, connections or dispatch queues are opaque in production. A service provides aggregate CPU and memory measurements but no visibility into active versus available resources, pending work, wait duration or hard capacity failures.',
    consequences:
        '- High request latency with low CPU can be misdiagnosed as an idle/healthy service instead of threads waiting on a resource pool.\n- Teams may increase the wrong resources, miss exhausted backend dependencies or resort to emergency thread dumps before identifying the bottleneck.',
    detection:
        '- Enumerate production-critical resource pools and throttles, then check available metrics or diagnostic APIs for active/in-use, maximum, queued, rejected, timed-out and wait-duration information.\n- Under controlled contention, confirm the monitoring view distinguishes saturated pools and idle processing capacity; do not infer unobservable state solely because a custom metric name is missing if framework telemetry covers it.\n- Distinguish this from REL-002 (unbounded pool waiting): a correctly bounded pool may still be an opaque operational bottleneck.',
    remediation:
        '- Expose accurate bounded gauges/counters/histograms for pool occupancy, queue age, acquisition failures, rejections and connection wait times using established instrumentation.\n- Tie saturation to dependency and business outcomes in dashboards and controlled fault tests; bound metric cardinality and avoid leaking tenant-sensitive labels.',
    exceptions:
        '- Tiny or noncritical fixed resources with inherent platform visibility may not need bespoke metrics; use existing standardized telemetry where available.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
