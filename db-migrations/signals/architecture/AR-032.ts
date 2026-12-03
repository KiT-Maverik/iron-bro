import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'microservice-granularity-forces-chatty-request-orchestration',
    name: 'Microservice Granularity Forces Chatty Request Orchestration',
    summary:
        'A business operation needs excessive synchronous cross-service steps or UI-layer choreography because service boundaries are too fine or misplaced.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A nominally independent business capability is split across many tiny services, so every user action requires a series of remote calls, inter-service hops or ad hoc orchestration in the user interface/API layer. This can defeat desired deployment independence and amplify latency or failure coupling.`,
    consequences: `- Critical request latency and availability become dependent on many network hops.
- Changes to one business operation require coordinating several services.
- UI or gateway code assumes domain workflow ownership and becomes fragile.`,
    detection: `Trace representative high-value request paths across UI, gateway, controllers and service clients. Identify synchronous dependency chains, required serial round trips, domain decisions scattered across UI/API, correlated multi-service changes and whether one capability can be deployed independently. Use distributed traces or latency/error budgets where available; if not, identify the actual required call graph and report performance risk as unmeasured. Contrast with legitimate aggregation and cross-context collaboration before attributing excessive coupling to granularity. No fixed call-count or service-count threshold is valid.

As a granularity check, compare each service's stated responsibility with the cohesion of its exposed operations. Trace whether nominally tiny services are merely thin wrappers around implementation classes and whether key workflows repeatedly hop between them. Record serial versus parallel remote calls, measured latency, error propagation and cross-service release coordination. The number of classes or services is not evidence by itself.

For a proposed service split/consolidation, establish the stated priorities (for example deployability versus responsiveness and fault containment) rather than optimizing one metric in isolation. In performance-sensitive call chains, estimate the critical path using **measured** network round-trip distributions and serial-versus-parallel requests; compare p95/p99 tail latency under representative load, not only an assumed average or a hypothetical protocol benchmark. Check how independent deployment and rollback would change under the proposed boundary.`,
    remediation: `Reassess boundaries against cohesive business capabilities and real change/deployment patterns. Where justified, co-locate operations or expose a capability-level command; place necessary workflow coordination in an explicit application/process boundary rather than accidental client choreography. Keep useful BFF read aggregation, independent ownership and scalability boundaries. Verify representative latency, contract behavior, failure propagation and deployability after any boundary change; a shared database is not an automatic remedy.

Consider co-locating closely related responsibilities only where measured communication/reliability costs outweigh independent deployability. Bounded parallel calls and asynchronous coordination are valid alternatives when domains truly require separation; compare both against business priorities and failure semantics.

Architectural decisions may legitimately prioritize independent releases over modest additional latency or prioritize failure isolation over isolated service-level testability. The protocol comparison in Richards's Chapter 9 is illustrative, not measured evidence that AMQP is faster than HTTP in the reviewed environment. The benchmark must fit the actual topology and workload.`,
    exceptions: `Legitimate bounded-context collaboration, an intentional aggregator, BFF fan-out, parallel reads and saga coordination do not automatically indicate overfragmentation. Synchronous service communication is not intrinsically wrong; the book's 2015 warning is a diagnostic cue, not a ban.`,
    supportingPublications: ['microservices-antipatterns-pitfalls', 'software-architecture-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'microservices-antipatterns-pitfalls',
    'software-architecture-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
