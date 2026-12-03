import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-007.md. No database-managed fields. */
const signal = {
    slug: 'repeated-calls-continue-into-a-persistently-failing-dependency',
    name: 'Repeated Calls Continue Into a Persistently Failing Dependency',
    summary:
        'Callers continue expensive attempts during an established dependency outage without effective failure containment.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A service keeps invoking a dependency that is demonstrably unavailable or timing out, consuming scarce caller capacity and potentially worsening the dependency's recovery. A per-call timeout alone bounds each operation but does not stop repeated futile calls from sustained traffic.",
    consequences:
        '- Repeated waits, connection creation and logging exhaust capacity even during extended known failures.\n- A failed lower layer propagates degraded availability to otherwise functional operations.',
    detection:
        '- When a nonessential downstream capability is persistently unavailable, verify that its requests can fail promptly with an accurate degraded response, without trapping shared handler threads or repeating futile calls. Distinguish optional feature failure from an essential write that must not be falsely acknowledged.\n- Trace calls to failure-prone dependencies during sustained outage scenarios. Check for health-aware admission, bounded breaker/cooldown behavior, fallback modes and concurrency limits across SDK, service mesh, gateway and application layers.\n- Measure whether each user request still makes the full remote attempt after a repeated confirmed failure; distinguish legitimate probes and recovery attempts from unbounded routine traffic.\n- Do not prescribe a circuit breaker solely because a remote API exists. Confirm an outage scenario, measurable amplification/risk and that other guards are insufficient.',
    remediation:
        '- Use a well-defined circuit breaker, adaptive concurrency or fail-fast boundary as justified; bound attempts and probe recovery with safe half-open/limited traffic.\n- Expose state transitions and error classification. Align degradation policy with actual business requirements, ensuring invalid user input does not trip a dependency breaker.',
    exceptions:
        '- Failover at a lower layer, bounded short-lived retries, low-cost highly available calls or asynchronous durable queues can make an explicit breaker unnecessary. Incorrect breaker settings can introduce false outages.',
    supportingPublications: [
        'secure-by-design',
        'microservices-antipatterns-pitfalls',
        'release-it-1e',
        'dependency-injection-principles-practices-patterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'microservices-antipatterns-pitfalls',
    'release-it-1e',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
