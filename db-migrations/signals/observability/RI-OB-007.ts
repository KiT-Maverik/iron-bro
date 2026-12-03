import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-007.md. Historical RI-OB-007 is not a database key. */
const signal = {
    slug: 'observability-component-health-cannot-be-mapped-to-business-capability-impact',
    name: 'Component Health Cannot Be Mapped to Business Capability Impact',
    summary:
        'Monitoring exposes host/service metrics but cannot identify which user-facing operations are impaired by a failing dependency.',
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
        'Operational status consists solely of host/process health or local service counters, with no reliable dependency mapping or end-to-end business metrics for critical capabilities. A component outage may be visible without showing which user journeys, orders or feeds are affected; alternatively, all components appear healthy while the business result fails.',
    consequences:
        '- Incident priority and impact remain ambiguous even when the broken component is known.\n- Local component optimization can leave the actual end-to-end constraint untouched, wasting engineering effort.',
    detection:
        "- Identify explicitly critical business capabilities and their dependent service paths; inspect what telemetry, traces and synthetic checks represent successful business outcomes and dependency relationships.\n- For an injected critical dependency fault, determine whether operators can identify affected functionality and user impact using available instrumentation, not just CPU and process state.\n- Do not insist on a particular enterprise 'single pane of glass' dashboard; adequate documented queries, traces and business probes may already provide the required view.\n\n**Minimum evidence for an actionable finding:** Choose one established critical capability (for example, checkout completion), identify the handlers/dependencies it requires, and identify the current success/error/latency signals or synthetic checks that would reveal failure. Confirm a missing capability-to-signal mapping or a controlled fault that leaves a critical business failure invisible. If the critical journeys, service ownership or monitoring definitions are not available to a repository-only reviewer, report **cannot assess with available artifacts** and request the named contract; do not guess business criticality or demand a new dashboard.",
    remediation:
        '- Connect key business transaction counters and outcome/latency probes with the responsible service/dependency signals; preserve stable service and feature identities.\n- Expose enough topology and request correlation to triage cross-tier problems without recreating vendor-specific application coupling.',
    exceptions:
        '- A small single-function service may already have a one-to-one mapping from process health to user impact; low-criticality features may need only coarse reporting.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
