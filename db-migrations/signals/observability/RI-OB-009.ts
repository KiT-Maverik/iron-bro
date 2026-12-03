import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-009.md. Historical RI-OB-009 is not a database key. */
const signal = {
    slug: 'observability-monitoring-alert-policy-hardcoded-into-core-business-logic',
    name: 'Monitoring Alert Policy Hardcoded into Core Business Logic',
    summary:
        'Thresholds, escalation destinations and fleet health aggregation are embedded in application code instead of configurable monitoring policy.',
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
        'An application directly decides operational warning thresholds, page recipients or status aggregation rules in business modules rather than emitting meaningful state/metric observations. Tuning alerts for different load patterns or operational requirements then forces an application release or fork.',
    consequences:
        '- Simple policy adjustments risk production deployment and create coupling to a specific monitoring vendor or team structure.\n- Business logic can accidentally change when alert thresholds are tuned, while monitoring cannot adapt independently to traffic patterns.',
    detection:
        '- Find logging/monitoring branches that hardcode alert thresholds, severity escalation and notification destinations; determine if they are genuinely business invariants or external operations policy.\n- Trace a routine threshold or routing change: can it be made in an authorized monitoring configuration, or does it require code changes and coordinated deployment?\n- Do not flag internal safety cutoffs, circuit-breaker transitions, or domain policy thresholds solely for being expressed in code; this signal concerns _observation/alerting policy_, not enforcement of correctness.',
    remediation:
        '- Expose stable measurements, domain events and current states through supported telemetry interfaces; configure alert evaluation, rollups and escalation within the operations layer.\n- Keep meaningful business severity and error classifications in the application where appropriate, but avoid making specific dashboards or vendor APIs part of core domain contracts.',
    exceptions:
        '- Embedded applications without a monitoring service may intentionally enforce simple local alert behavior. Explicit policy-as-code libraries can also be an appropriate, independently deployed configuration source.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
