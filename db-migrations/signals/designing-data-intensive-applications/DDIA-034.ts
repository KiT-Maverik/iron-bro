import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-034.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-independent-event-consumers-accidentally-share-work-queue-delivery',
    name: 'Independent Event Consumers Accidentally Share Work-Queue Delivery',
    summary:
        'Two independently required downstream functions are configured as competing consumers of the same work queue or consumer group, so each receives only a subset instead of every event.',
    source: 'ai',
    category: 'CRS',
    areas: ['backend', 'data-pipelines'],
    problem:
        'A system needs separate business capabilities to observe every published event, such as search indexing and billing audit, but both are attached to a broker subscription whose consumer-group or work-queue semantics distribute each event to only one worker. The configuration confuses parallel workers within one logical consumer with independent fan-out subscriptions.',
    consequences:
        '- Each downstream view or required side effect permanently misses events routed to the other consumer, even though the broker reports successful processing.\n- Adding a new independent consumer unexpectedly steals work from existing subscribers.',
    detection:
        "- Identify which logical functions must see every event versus which worker instances merely share one function's workload. Trace queue bindings, subscription names, group IDs and broker delivery mode.\n- Publish a uniquely identifiable test event and verify each independent function receives it, while multiple replicas of the same function may legitimately divide it.\n- Check whether the broker configuration already creates independent fan-out subscriptions even if application code shares a common topic name; sharing a topic alone is not a defect.",
    remediation:
        '- Give every independently required consumer function an independent subscription/group or correctly bound queue, while allowing replicas of that function to share its own work partition.\n- Test full fan-out and independent recovery after adding or redeploying subscriber groups; ensure retention supports late subscribers where required.',
    exceptions:
        '- Competing consumers within a single logical processing stage are the intended and efficient load-balancing pattern.\n- Some events require exactly one downstream executor, in which case independent fan-out would introduce duplicate work.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
