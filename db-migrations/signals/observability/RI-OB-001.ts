import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/observability/RI-OB-001.md. Historical RI-OB-001 is not a database key. */
const signal = {
    slug: 'observability-completed-request-latency-masks-stalled-work',
    name: 'Completed-Request Latency Masks Stalled Work',
    summary:
        'Latency computed from completed requests can look healthy while stalled operations accumulate outside the sample.',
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
        'Latency dashboards aggregate durations for terminal responses, possibly including both successes and errors, while requests still waiting for resources or dependencies have no completion sample. As unfinished work accumulates, completed-request averages can stay normal or improve despite growing queue age, capacity exhaustion and customer-visible timeouts.',
    consequences:
        '- The service appears fast on a dashboard precisely when a consequential fraction of requests is hanging or timing out.\n- Capacity incidents are detected late because response-time summaries do not reflect actual user-experienced errors or incomplete operations.',
    detection:
        '- Trace metric recording points from request acceptance through terminal success, error, deadline and disconnect outcomes; inspect which outcomes enter latency statistics and which are reported separately.\n- In a controlled stalled-dependency or exhausted-pool test, compare latency distributions for completed successes _and errors_ with accepted requests, outstanding count/age, deadline failures, cancellations and synthetic end-to-end outcomes. Confirm whether timeouts are counted at their actual terminal boundary.\n- Do not require one latency histogram to include infinite duration: a separate, effective pending-work age and timeout/error metric can give sufficient visibility. Demonstrate a real observability gap before reporting.',
    remediation:
        '- Measure completed request latency together with attempts, success/failure/timeout rates, current in-flight counts and age, queue waits and external user-experience probes.\n- Expose explicit metric semantics and verify incident dashboards/alerts detect an injected hung-request scenario.',
    exceptions:
        '- Latency distributions for completed or successful requests remain useful when explicitly labeled and paired with effective failure, backlog and oldest-in-flight indicators.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
