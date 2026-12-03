import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-006.md. Historical RI-OB-006 is not a database key. */
const signal = {
    slug: 'observability-in-process-only-health-monitoring-misses-dead-or-hung-instances',
    name: 'In-Process-Only Health Monitoring Misses Dead or Hung Instances',
    summary:
        'A critical instance is assessed only by telemetry it emits itself, so death or deadlock causes silence rather than a detected failure.',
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
        "An application's own logger or internal metrics process is the sole detector of its liveness. If the process terminates, hangs or loses connectivity, it cannot report its own failure, while the monitoring system may continue showing stale green state.",
    consequences:
        '- Crashes, full deadlocks and host loss can remain invisible until users report failures.\n- Last-known health values are treated as current despite lack of fresh observations.',
    detection:
        '- Map which independent actor checks liveness, request completion and telemetry freshness. Test the process terminating or becoming nonresponsive without a final log message.\n- Check external heartbeats, active probes, missing-data/staleness logic and agent/host-loss alerts; validate the observation channel is not assumed to be reliable after a process failure.\n- Do not require a specific external monitoring vendor or per-node agent when a managed platform or external synthetic check already detects the same failure.',
    remediation:
        "- Use externally evaluated heartbeat/health probes or platform-level process monitoring with explicit stale-data handling and recovery ownership.\n- Differentiate no telemetry received, transport failures and the application's own reported degraded state; test silent termination and hang scenarios.",
    exceptions:
        '- A noncritical batch process may rely on scheduler exit status and durable job logs rather than continuous external heartbeat; the required monitoring frequency depends on recovery objectives.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
