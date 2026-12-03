import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/performance/PERF-007.md; source ID PERF-007. */
const signal = {
    slug: 'redundant-background-requests-without-relevant-state-changes',
    name: 'Redundant Background Requests Without Relevant State Changes',
    summary:
        "Polling or autocomplete logic sends frequent equivalent requests while the user's relevant input and required data are unchanged.",
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['frontend', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A client schedules network calls at fixed short intervals or on every keystroke/render even when the query, relevant inputs or available remote state have not changed. Repeated calls generate traffic and backend work with no proportional user benefit.',
    consequences:
        '- High client counts multiply inexpensive-looking calls into avoidable upstream load and connection pressure.\n- Overlapping requests may deliver responses out of order, waste rendering work or contend with higher-value interactions.',
    detection:
        '- Trace timers, effects, event handlers, request keys and cancellation behavior on live client workflows, especially autocomplete, search suggestions and status updates.\n- Measure requests per user interaction and compare consecutive request parameters/results. Confirm unnecessary equivalence, in-flight overlap or an update interval disproportionate to the freshness requirement.\n- Do not conclude all polling is wrong: distinguish intentional monitoring, live dashboards, heartbeats, safety-critical freshness and server push unavailable by design.',
    remediation:
        '- Trigger on meaningful input/state changes, debounce where it improves experience, suppress equivalent in-flight queries, cancel stale results and choose refresh intervals based on explicit freshness needs.\n- Use supported subscriptions/server push or invalidation-based updates only where their additional complexity is justified by measured benefits.',
    exceptions:
        '- Deliberate bounded polling may be simpler and safer than event streams for infrequently changing data; fast autocomplete may require immediate responses when supported by request budgets.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
