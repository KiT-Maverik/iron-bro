import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-005.md. Historical RI-OB-005 is not a database key. */
const signal = {
    slug: 'observability-critical-runtime-state-changes-are-not-observable',
    name: 'Critical Runtime State Changes Are Not Observable',
    summary:
        'A circuit breaker, connector or processing mode can change operational state without a durable or queryable transition event.',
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
        'A component changes from enabled to disabled, healthy to degraded, or breaker closed to open, but publishes neither a reliable status metric nor an event describing the transition. Its current state and the reason it changed are unavailable to operating teams after the fact.',
    consequences:
        '- Incidents cannot be correlated to the moment a dependency or feature was disabled or reenabled.\n- Operators may conclude a feature is healthy while its circuit is deliberately cut off or held in manual override.',
    detection:
        '**Runtime feature-toggle audit (Secure by Design, Chapter 8):** For production toggles that change access, exposure or critical behavior, inspect effective state and change history: who or what changed the flag, when, and to which value. Verify equivalent audit records from a managed flag provider before concluding that a new application log is needed. Purely decorative toggles are not automatically critical state transitions.\n\n- Identify critical state machines and operational overrides, then examine how their active state and meaningful transitions reach metrics, logs, events or administrative views.\n- Trigger or simulate a state transition and verify that the current value, timestamp and useful reason remain observable through the monitoring/diagnostic interfaces.\n- A state already exposed with sufficient events/metrics does not require a redundant log line; focus on the missing ability to distinguish transitions and operator-controlled degraded modes.',
    remediation:
        '- Publish bounded, structured state transitions and current-state metrics with component identity and reason classification; make manual overrides visible and auditable.\n- Preserve transition history long enough for incident analysis and ensure sensitive operational controls are access-restricted.',
    exceptions:
        '- Purely internal short-lived state that cannot affect service operations may not need production instrumentation.',
    supportingPublications: ['secure-by-design', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e', 'secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
