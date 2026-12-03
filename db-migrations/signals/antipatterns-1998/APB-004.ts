import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/antipatterns-1998/APB-004.md; source document remains immutable. */
const signal = {
    slug: 'fine-grained-local-contract-exposed-as-remote-api',
    name: 'Fine-Grained Local Contract Exposed as Remote API',
    summary:
        'A local in-process interface is mechanically published over a network although its fine-grained calls and hidden locality assumptions make ordinary operations expensive or unsafe.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A component's local methods or generated in-process signatures are directly exposed as distributed service operations without redesigning the interaction boundary. Callers must make many serial remote requests to complete one cohesive operation, or the contract assumes local shared memory, filesystem access or atomic method sequencing that a network cannot guarantee. A generator alone is not a defect: it is the unexamined **local-to-remote semantic mismatch**.",
    consequences:
        '- Network round trips, timeouts and partial failures multiply across an operation that was cheap in-process.\n- Clients inherit implementation-specific object structure and release coupling; a local refactoring becomes a distributed compatibility change.\n- Repeated fine-grained calls can conceal missing batching, transactional or failure-handling semantics.',
    detection:
        '1. Locate generated RPC/HTTP interfaces, schema emitters or wrappers that publish methods from local classes or headers.\n2. Trace one representative business operation from consumer to provider and identify mandatory synchronous calls, dependent object traversal, payload sizes and assumed state shared between calls. Confirm actual or plausibly material latency/failure costs using traces or workload constraints where available; do not invent performance numbers.\n3. Inspect whether the published API has stable capability-level semantics independent of provider class details, and whether network boundaries include explicit errors, retries/idempotency and authorization as required.\n4. Differentiate from AR-032: this signal starts with a **mechanically exported local contract** in one remote boundary, whereas AR-032 concerns service granularity and cross-service orchestration. Report only the better-evidenced root cause.',
    remediation:
        'Design a stable remote capability boundary around operations and data needed together, with suitable batching or coarse-grained commands where justified. Keep fine-grained implementation details local; choose explicit wire DTOs and remote error/failure contracts, then test latency, partial failures and compatibility of representative consumers. Do not require every remote API to be coarse-grained: streaming, independently useful small requests and local-network protocols may justify fine operations.',
    exceptions:
        'A generated contract may already be intentionally remote-native, asynchronous or low-chattiness; co-located processes may share a reliable fast IPC boundary. Measured tiny independent operations do not become defects by being remote. Compatibility requirements can justify temporarily preserving a legacy wire contract.',
    supportingPublications: ['antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
