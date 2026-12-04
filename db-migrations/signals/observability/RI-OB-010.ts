import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-010.md. Historical RI-OB-010 is not a database key. */
const signal = {
    slug: 'observability-monitoring-signal-transport-fails-with-the-production-network-it-observes',
    name: 'Monitoring Signal Transport Fails with the Production Network It Observes',
    summary:
        'An availability-critical monitoring path has the same unprotected failure dependency as the system whose outage it must report.',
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
        "During a relevant production network failure, monitoring agents cannot reach their collectors or external observers, and missing telemetry is interpreted as continued health. The monitoring path lacks an independently evaluated silence, host-loss or network-partition alarm consistent with the system's recovery objectives.",
    consequences:
        '- The operations team becomes blind to a network outage just when the service is inaccessible.\n- Stale last-known-good dashboards give an incorrect impression of health, delaying escalation.',
    detection:
        '- Map monitoring traffic paths and critical production transport dependencies; inspect out-of-band monitoring, independent external probes and no-data alert rules.\n- Test or reason from network partition scenarios where production traffic fails and monitoring exports stop. Determine whether independent actors still identify loss within the accepted detection window.\n- A shared network is not automatically defective: independent heartbeat expiry, alternate probes or resilient transport may still detect the incident. Avoid confusing this with RI-OB-006, which covers process death without any emitted signal.',
    remediation:
        '- Evaluate no-data/agent-loss alarms outside the partitioned failure domain and verify alert delivery still reaches responders when the monitored network is down. Add external probes or segregated monitoring transport if local missing-data detection cannot meet recovery objectives.\n- Protect monitoring data confidentiality with proper network and authentication controls and test failure visibility under partitions.',
    exceptions:
        '- Small best-effort services may accept delayed monitoring during complete infrastructure outages if the risk is understood; independent managed infrastructure telemetry can satisfy the objective.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
