import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-003.md. No database-managed fields. */
const signal = {
    slug: 'health-check-passes-while-critical-service-path-is-broken',
    name: 'Health Check Passes While Critical Service Path Is Broken',
    summary:
        "A liveness-only health probe reports success although the application's necessary request-serving path is unavailable.",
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
        'The monitor probes an independent HTTP status handler or process heartbeat while important request handlers, execution pools or dependencies have failed. The reported healthy state is then used to make routing or operational decisions that assume real work can succeed.',
    consequences:
        '- Broken instances continue receiving work and incidents are masked from readiness checks.\n- A green dashboard does not establish that customer-critical transactions can complete.',
    detection:
        "- A green component/host health display is insufficient where the feature can fail for real users while components are individually responsive. Check that independent end-to-end transaction probes validate response content, expected latency and missing/expired observations rather than only service process availability.\n- For feature-level availability monitoring, inspect the actual synthetic transaction: does it execute a representative functional path, enforce a documented response-time budget and **verify correct business output**, rather than just returning HTTP 200? Confirm how failures across multiple monitoring locations are aggregated. Use non-mutating or tagged synthetic identities so monitoring does not pollute production business state.\n- Compare each probe's execution resources and dependency checks with the actual critical request path; determine how its result is consumed (liveness, readiness, synthetic monitoring or alerting).\n- Inject or review evidence of failures in the worker pool, database resource acquisition and external dependency paths. Check whether an appropriate readiness or synthetic check changes state.\n- Do not flag a deliberately shallow _liveness_ endpoint when separate readiness and end-to-end probes cover the required guarantees. Distinguish premature startup admission (REL-017) from an instance that remains reported healthy after losing a necessary serving path.",
    remediation:
        "- Keep liveness lightweight; make readiness accurately represent the instance's ability to accept its promised traffic, and use independent functional/synthetic checks for business-critical end-to-end operations. Do not make every replica simultaneously fail readiness solely because one _shared_ dependency is temporarily down: this can remove all backends while obscuring the outage.\n- Avoid making startup/readiness tightly dependent on optional services; define documented failure/degraded states and appropriate load-balancer behavior.",
    exceptions:
        '- Health checks must not themselves cause overload or data mutations. Some dependencies are optional, and transient blips may warrant debouncing rather than immediate eviction.',
    supportingPublications: ['microservices-antipatterns-pitfalls', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'microservices-antipatterns-pitfalls',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
