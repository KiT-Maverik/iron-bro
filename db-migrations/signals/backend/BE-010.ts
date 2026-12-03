import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'out-of-order-event-overwrites-newer-state',
    name: 'Out-of-Order Event Overwrites Newer State',
    summary:
        'A replicated or projected entity applies older change events after newer ones without a version or ordering rule.',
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
    problem: `An event consumer blindly applies incoming updates to a read model or data replica. Delayed/redelivered old events arrive after a newer state and roll the projection backward.`,
    consequences: `- Replicas diverge and stale values reappear after network recovery.
- Consumers produce incorrect downstream decisions even though all events were delivered.`,
    detection: `- Trace how each event identifies the entity and its causal/version order, plus ordering guarantees of the broker and partitioning.
- Deliver two valid versioned changes in reverse order and check whether the projection preserves the newest valid state.
- Determine if the domain is commutative, append-only, CRDT-based or explicitly last-arrival-wins before treating out-of-order application as defective.`,
    remediation: `- Attach stable entity identity and version/sequence metadata, enforce monotonic state transitions or buffer/reorder when necessary.
- Use transactionally consistent revisions and handle duplicate/equal-version events explicitly.`,
    exceptions: `- Commutative aggregations and intentionally order-independent operations may safely apply events in any order.`,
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
