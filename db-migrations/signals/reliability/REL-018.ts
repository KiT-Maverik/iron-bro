import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-018.md. No database-managed fields. */
const signal = {
    slug: 'shutdown-terminates-in-flight-work-without-bounded-drain',
    name: 'Shutdown Terminates In-Flight Work Without Bounded Drain',
    summary:
        'An instance stops accepting or executing work abruptly without finishing, retry-safe handoff or timing out active operations safely.',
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
        'A deployment signal, operator action or scale-down kills a service while it still accepts new traffic or has active transactions. There is no effective drain, ownership handoff or bounded cleanup path; queued operations and in-flight writes can be discarded or left ambiguous.',
    consequences:
        '- Rolling deployments and host maintenance interrupt otherwise healthy user operations and can leave partial external effects.\n- Long-running requests may hang indefinitely if shutdown lacks a finite drain deadline, preventing timely operational recovery.',
    detection:
        '- During a staged N/N+1 release, verify that each instance stops accepting new work before its binary is replaced, completes or safely transfers in-flight requests, and that load balancers enforce drain and resumption behavior. Test this alongside the schema, static-asset and API compatibility of the overlap period.\n- Inspect process signal handlers, request ingress/readiness removal, connection draining, worker lease cancellation, transaction completion and orchestrator termination grace periods.\n- Test termination under representative in-flight work. Verify new requests stop, existing work completes or is safely recoverable, and a documented hard deadline eventually terminates cleanup.\n- Distinguish deliberately crash-safe queues and stateless idempotent retries that already provide safe handoff. The absence of a specific SIGTERM handler alone does not prove the platform lacks graceful termination.',
    remediation:
        '- Remove the instance from routing before shutdown, stop accepting new work, allow bounded in-flight completion or durable handoff, then release resources and exit by the configured deadline.\n- Coordinate orchestration drain timeout, visibility timeouts, readiness and retry/idempotency semantics; test both normal and forced termination.',
    exceptions:
        '- Emergency termination may intentionally sacrifice in-flight work to stop corruption or protect safety, and crash-safe durable systems may not need synchronous draining.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
