import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'new-event-identity-generated-on-delivery-retry',
    name: 'New Event Identity Generated on Delivery Retry',
    summary:
        'A publisher assigns a fresh event identifier when retransmitting the same logical event, defeating consumer deduplication.',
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
    problem: `Publication retries reconstruct a new event envelope and generate a different event ID even though the business event has not changed. Consumers can no longer recognize a redelivery as the same logical event.`,
    consequences: `- Deduplication keyed by event ID fails and side effects can repeat.
- Auditing and replay semantics become ambiguous across publishing failures.`,
    detection: `- Trace when event IDs are created relative to business event persistence and broker retry operations.
- Simulate a publish timeout with uncertain acknowledgement and compare the identifiers and payload identity across attempts.
- Distinguish a genuinely new business event from retransmission of a prior event.`,
    remediation: `- Assign an immutable event ID once per logical event before publishing, persist it with the event or durable queue, and reuse it for retries.
- Ensure the consumer has effective deduplication/invariant controls independently of publisher behavior.`,
    exceptions: `- Some event transports use stable business identifiers or deterministic conflict resolution instead of an explicit envelope ID.`,
    supportingPublications: ['agent05-opensource-restful-api-guidelines-1tqn4co'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
