import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'atomic-business-operation-split-across-independent-event-processors',
    name: 'Atomic Business Operation Split Across Independent Event Processors',
    summary:
        'An operation requiring all-or-nothing consistency is divided among independent asynchronous components without a suitable consistency design.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Several asynchronous processors or remote services each commit part of a business operation although a specified business invariant requires a stronger consistency guarantee than the workflow provides. Partial failure can expose or retain a prohibited state; a compensating action may not fully undo an external or irreversible effect.`,
    consequences: `- Partial commits violate financial, inventory or workflow invariants.
- Retries and manual repair can duplicate side effects or create contradictory state.
- Failure windows and operational recovery are difficult to reason about.`,
    detection: `State the precise invariant and its permitted visibility/consistency window before judging topology. Map all writers, durable commit and acknowledgement boundaries, compensation and reconciliation paths, plus irreversible effects (for example, charges or third-party notifications). Model failure after each partial commit, delayed or duplicated messages and a compensation that itself fails. Confirm a reachable state that violates the actual requirement without adequate prevention or recovery. Multiple events, an interim pending status or lack of global ACID transactions alone do not prove a defect.

Where the same business invariant repeatedly requires cross-service ACID coordination, examine whether service/data ownership is split more finely than the transaction boundary warrants. Compare this structural cause with a deliberately accepted eventual-consistency and compensation model; the mere presence of several databases does not prove an invariant violation.

If the implementation relies on a broker transaction that atomically releases several messages (the pattern illustrated by Richards's Figure 10-3), explicitly trace the **scope of that atomicity**. A commit that publishes messages to multiple queues does not by itself make the independent recipients' later database updates or external side effects atomic. Verify the business invariant at consumer side-effect boundaries and after crash/redelivery, not solely at the producer's messaging commit.`,
    remediation: `Where an invariant genuinely requires indivisible commit/visibility, keep its authoritative decision and state transition within a suitable transaction/consistency boundary rather than treating compensation as equivalent to rollback. If intermediate states and compensating business actions are acceptable, design a durable saga/process manager with idempotent commands, explicit terminal/failure states, retry limits and reconciliation. Model irreversible side effects separately and add failure-injection tests that assert the invariant under crashes, duplicates and partial recovery.

If strict atomicity is essential, service consolidation around that invariant can be preferable to distributed commit machinery; where distributed consistency is intentional, explicitly design pending states, idempotency, compensation and recovery. Avoid treating two-phase commit or a saga as universally required.

A transactional enqueue can be appropriate for coordinating **message visibility**, while a durable saga, reconciliation or a shared transactional data boundary may still be needed for business outcomes. Do not treat all multi-queue messages as requiring distributed XA/2PC or assume REST compensation provides an all-or-nothing rollback.`,
    exceptions: `Eventual consistency is legitimate when visible intermediate states are allowed, an eventual recovery path is demonstrated and the business invariant is preserved. Independent side effects do not need distributed atomicity merely because they originate from one request. A coordinator may be appropriate; the book's preference against cross-service orchestration is context-dependent. A saga is not a substitute for genuinely strict atomicity where effects cannot be compensated.`,
    supportingPublications: ['microservices-antipatterns-pitfalls', 'software-architecture-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'microservices-antipatterns-pitfalls',
    'software-architecture-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
