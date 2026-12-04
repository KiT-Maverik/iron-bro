import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-017.md. No database-managed fields. */
const signal = {
    slug: 'application-accepts-requests-before-critical-startup-completes',
    name: 'Application Accepts Requests Before Critical Startup Completes',
    summary:
        'Traffic reaches an instance before required initialization and dependencies are ready for its promised operations.',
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
        'A process begins accepting real work or advertises readiness as soon as a port binds, while essential components, migration/version checks, pools or owned state have not initialized. New requests can hit partially constructed components or fail unpredictably.',
    consequences:
        '- Deployments and restarts cause intermittent failures and inconsistent data handling; readiness probes can mark the process healthy too early.\n- Startup exceptions may become silent broken service states rather than clearly reported initialization failures.',
    detection:
        '- Trace startup ordering, request listener activation, readiness publication and initialization error propagation; identify operations that cannot work before a specific initialization succeeds.\n- Test delayed/failed essential initialization and verify no real traffic is admitted prematurely; distinguish optional dependencies and valid degraded modes.\n- Do not demand every external dependency succeed before every process starts: the criterion is a documented, essential capability and truthful readiness, not an absolute startup dependency checklist.\n- Distinguish this initialization window from REL-003: if an already-ready instance loses a critical serving path while a shallow health probe stays green, investigate the health-check contract rather than double-reporting the same fault.',
    remediation:
        '- Gate load-balancer readiness or the affected routes until essential initialization succeeds; on failed mandatory initialization, surface explicit failure rather than silently serving from a partial state. Avoid gating unrelated healthy routes on optional dependencies.\n- Separate process liveness from ability to serve traffic; test rolling restarts, partial failures and recovery.',
    exceptions:
        '- Intentional partially available services may serve static/status functions during initialization when those routes are correctly isolated and advertised.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
