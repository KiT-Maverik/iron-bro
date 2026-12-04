import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'missing-failure-strategy-for-asynchronous-messaging',
    name: 'Missing Failure Strategy for Asynchronous Messaging',
    summary:
        'Required event processing assumes brokers, connections and consumers remain available without recovery or failure semantics.',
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
    problem: `Code publishes or consumes business-critical events with no deliberate behavior for broker unavailability, lost connections, unresponsive processors, delivery failure or redelivery. The software may acknowledge work before durable acceptance or silently abandon the process.`,
    consequences: `- Business workflows can stall indefinitely or lose required actions.
- Repeated deliveries or reconnects can cause unintended effects without clear handling.
- Operators cannot distinguish delayed work from dropped work.`,
    detection: `- For each business-critical path, trace the producer's authoritative write, durable publication (or outbox), broker acknowledgement, consumer effect and consumer acknowledgement/offset commit. Identify the required delivery guarantee and where each step becomes durable; a broker enqueue acknowledgement is not evidence that downstream processing succeeded.
- Inject failures before/after publication, external effects and consumer acknowledgement. Determine whether required work can be lost, indefinitely stalled or safely replayed. Inspect managed client/broker durability, reconnect behavior, bounded retries, poison-message policy, dead-letter recovery, lag alerts and manual replay.
- For stateful stream processors, additionally check whether input offsets and recoverable operator state advance together. Prefer DDIA-032 for an offset/checkpoint mismatch, and BE-009 for a proven duplicate _external side effect_. A framework's internal exactly-once guarantee does not automatically cover external sinks.
- Compare effective at-most-once, at-least-once or explicitly lossy semantics with the documented business requirement. Do not report missing custom retry loops when supported broker/client mechanisms already provide equivalent recovery.`,
    remediation: `Specify the required loss, delay and redelivery guarantees per business event. Where required, coordinate the business-state commit with durable publication (for example, a transactional outbox) and acknowledge processing only after the relevant durable work is safe. Use platform-aware reconnect, bounded retries, poison-message quarantine and operational replay/alerts; address consumer idempotency under BE-009 when repeated deliveries can duplicate effects. Test producer crashes, broker outages, consumer restarts and eventual recovery without assuming the broker alone provides end-to-end exactly-once behavior.`,
    exceptions: `Telemetry, nonessential notifications and explicitly lossy event streams may accept dropped messages. Managed broker clients can already provide reconnection and acknowledgement; do not require duplicate custom mechanisms. BE-009 in a pending PR covers non-idempotent consumer side effects specifically.`,
    supportingPublications: ['designing-data-intensive-applications', 'software-architecture-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'software-architecture-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
