import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/behavioral/implicit-event-driven-coupling.md; historical RG-DP-009 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-implicit-event-driven-coupling',
    name: 'Implicit Event-Driven Coupling',
    summary:
        'Business behavior depends on hidden listener order, delivery timing or side effects of loosely documented events.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A core business operation emits an event and assumes one or more observers will synchronously complete required state changes, yet the dependency is absent from the operation's contract. For example, `createOrder()` returns success while inventory reservation happens only if a separately registered listener runs. Events are not inherently wrong; the problem is making required consistency contingent on invisible listener wiring or ordering.",
    consequences:
        'Unregistered or failed listeners leave partial business state, debugging crosses hidden call graphs and tests pass or fail depending on subscription setup. Delivery retries can duplicate effects; synchronous callbacks may reenter partially initialized objects.',
    detection:
        "Trace event publishers, listeners, registration and delivery semantics. Identify any invariant whose correctness depends on a listener being registered, running in a specific order or finishing before a transaction completes. Compare the operation's promised completion point with actual delivery guarantees: an accepted/pending result under documented eventual consistency is not a false success. Simulate listener failure, duplication, delayed delivery and absent registration, then observe whether the documented operation contract is violated. Check for durable event storage, retries, idempotent handlers and an observable failed/pending state before treating asynchronous delivery as hidden coupling. Distinguish deliberate eventual consistency and side-effect notifications from undisclosed mandatory work.",
    remediation:
        'Keep critical invariant-preserving steps in an explicit transactional workflow, or model asynchronous processing as a reliable contract with outbox, durable delivery, idempotency and observable failure states where justified. An outbox alone does not guarantee that a handler executes exactly once; design for duplicate delivery and recovery. Document event ownership, ordering and retry semantics; isolate notifications from required domain transitions. Use an explicit service call when observer indirection hides a must-run dependency. Verify failure and reentrancy tests.',
    exceptions:
        'Telemetry, optional UI updates and genuinely decoupled domain events may appropriately use best-effort or asynchronous observers. A carefully defined eventually consistent workflow can be correct when its state and failure-handling guarantees are explicit.',
    supportingPublications: ['refactoring-guru-design-patterns-observer'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
