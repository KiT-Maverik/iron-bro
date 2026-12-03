import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'independent-event-consumers-hard-wired-into-synchronous-service-fan-out',
    name: 'Independent Event Consumers Hard-Wired into Synchronous Service Fan-Out',
    summary:
        'A producer calls every known event subscriber synchronously and couples its completion, deployment and failure semantics to recipients that should be independently interested in the event.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend', 'api'],
    architectureStyles: ['microservices'],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A service needs to announce a domain event to independent consumers, but implements delivery by maintaining an explicit list of recipient services and performing synchronous request/response calls to each. This embeds subscriber identity and ordering in the producer, so changing recipients or losing one consumer can affect the producer's primary operation. The issue is an **unwanted notification dependency**, not using HTTP or synchronous communication in general.`,
    consequences: `- A notification to an optional subscriber can extend or fail the initiating business request, creating avoidable latency and partial-success ambiguity.
- Adding or retiring a subscriber can require changes to the producer, increasing release coordination and coupling unrelated capabilities.
- Repeated attempts and partial failures may duplicate notifications or leave recipients inconsistent without delivery guarantees.`,
    detection: `- Locate business events such as completed orders or state-change notifications and follow dispatch paths. Look for hardcoded subscriber lists, loops over HTTP clients, synchronous awaits, recipient-specific branching and retry behavior in a producer's successful business request.
- Determine whether recipients are actually independent observers or **required participants** in a synchronous transaction. Verify that losing one optional subscriber can block business success or that onboarding a new subscriber requires producer-code changes. Identify whether event delivery, ordering, durability and replay guarantees are defined. Check the failure window between the producer's business-state commit and event publication: if the first succeeds but notification delivery fails, determine whether an independently retryable record exists.
- Measure or reason from the real call graph, confirmed failure behavior and service contracts; do not infer a problem from a handful of HTTP calls alone. AR-032 is preferable if the flow is truly a single synchronous business capability split into too many services. AR-029 covers missing failure handling _after_ asynchronous messaging is already used.`,
    remediation: `Where notifications are independent, publish a stable domain event or use an appropriately decoupled subscription mechanism (broker pub/sub, managed events, webhook dispatcher or a durable fan-out worker). Define producer commit versus publication guarantees, delivery semantics, retries, idempotent consumers, dead-letter/replay and schema evolution. If notification loss after business commit is unacceptable, use a transactional outbox or equivalent durable publication boundary and test crash/retry paths. A broker publish acknowledgment does not prove each recipient applied its side effect exactly once. Preserve explicit synchronous calls when business approval or immediate authoritative results are genuinely required; do not pretend a broker makes every downstream update one atomic transaction.`,
    exceptions: `A small fixed set of required participants, explicit request/response collaboration or a strongly consistent business workflow may legitimately call services synchronously. HTTP-based webhooks with independent durable delivery and subscriptions may already provide the needed decoupling; no particular wire protocol is mandatory.`,
    supportingPublications: ['microservices-antipatterns-pitfalls'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['microservices-antipatterns-pitfalls'] as const satisfies readonly SignalSetSlug[];
export default signal;
