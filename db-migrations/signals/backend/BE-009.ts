import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'non-idempotent-event-consumer-side-effects',
    name: 'Non-Idempotent Event Consumer Side Effects',
    summary:
        'An at-least-once event delivery can repeat a non-repeatable business effect because the consumer has no effective deduplication or idempotency guard.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend', 'data-pipelines'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A message consumer updates a counter, charges an account or triggers another irreversible effect on every delivery. Replays, restarts and broker redelivery can repeat one logical event.`,
    consequences: `- Duplicate durable effects, accounting errors or repeated customer notifications.
- Delivery retries cannot be safely used to recover from transient processing failures.`,
    detection: `- **Exactly-once scope (Kleppmann, Ch. 11):** Inspect whether a stream framework's checkpoint/transaction guarantee applies only to internal state/output or also encompasses the target database, email, external broker and input offset. Crash after the external effect but before source acknowledgement; confirm that the downstream side-effect is idempotent or transactionally coupled. Avoid treating a product's generic 'exactly once' label as evidence for every sink.

- Trace broker delivery semantics and consumer offset/ack lifecycle, then identify effects which are not naturally idempotent.
- Replay exactly the same logical event identifier before and after a controlled consumer restart, including failure after side-effect commit but before ack.
- Check for transactional inbox/deduplication, business uniqueness constraints or idempotent upserts across all side effects; do not assume at-least-once always causes a defect.`,
    remediation: `- Persist a deduplication or processed-event key atomically with the local effect, or make state transitions idempotent using business keys and version checks.
- Coordinate outbound effects through durable dispatch or equivalent idempotency at downstream boundaries.`,
    exceptions: `- Approximate analytics with explicitly tolerated duplication may intentionally omit strict deduplication.`,
    supportingPublications: [
        'designing-data-intensive-applications',
        'agent05-opensource-restful-api-guidelines-1tqn4co',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'company-zalando',
] as const satisfies readonly SignalSetSlug[];
export default signal;
