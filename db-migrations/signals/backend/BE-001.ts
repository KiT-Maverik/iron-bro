import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'non-idempotent-side-effect-under-retry',
    name: 'Non-Idempotent Side Effect Under Retry',
    summary: 'A retried operation can repeat durable side effects after an ambiguous response or network failure.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A create/charge/provisioning operation may complete successfully but its response is lost. The client retries and the server repeats the effect without a suitable idempotency boundary or deduplication mechanism.`,
    consequences: `- Duplicate charges, orders, notifications or resource creation.
- Clients cannot determine whether an ambiguous timeout means failure or success.`,
    detection: `- **Batch-task replay check (Kleppmann, Chapters 8 and 10):** If a mapper, worker or scheduled batch step can be retried, trace external writes/notifications it performs before the engine acknowledges task completion. Kill a task after the external effect but before its completion is recorded, then replay the same input. Confirm an idempotency key, effect-level deduplication or a safe staging/commit protocol; immutable batch file output alone does not protect external systems. For batch output visibility without external side effects, use DDIA-022 instead.

- For operations routed through a failover endpoint, inject an ambiguous disconnect immediately after commit or before response, then verify that client/driver recovery does not repeat a non-idempotent update. Node failover may abort an in-flight transaction; the client must distinguish a retryable read from a write with unknown outcome.
- Trace retry-capable callers, transport timeouts and the operation's effects, including async workers and event consumers.
- Reproduce a lost-response or timeout-after-commit scenario and see whether repeating the same logical request duplicates its effect. Also submit concurrent retries with the same intent: a non-atomic check-then-insert deduplication guard can pass both requests before either records its result.
- Do not assume every POST is problematic; check whether the endpoint is naturally idempotent or retry is prohibited and enforced.
- Check whether a caller-supplied request identifier, where supported, is actually honored across ambiguous responses; a request-id field without effective deduplication does not make a side-effecting operation retry-safe. Inspect token scope (caller/tenant and operation), same-token/different-payload behavior, expiry versus maximum retry delay, and the result returned for an already completed request.

**Rescheduled-replica retry check (Software Engineering at Google, Chapter 25):** trace a mutating request that can reach a relocated/restarted service instance. The previous replica may have committed the effect but failed before responding; an automatic network retry, or duplicate processing by two instances during failover, must not create a second charge/order/provisioning action. Inspect client-assigned request identities, durable deduplication, atomic commit scope and how payload changes are handled for repeated IDs. Require an actual non-repeatable effect and a reachable ambiguous-outcome path; read-only operations and safely idempotent mutations do not need additional infrastructure.`,
    remediation: `- Provide a stable caller-scoped request identity or business uniqueness invariant. Atomically claim and persist the deduplication key with the corresponding state change where a common transaction is available; otherwise use a durable coordination/recovery design. Store sufficient request intent and outcome to reject conflicting token reuse and provide a semantically equivalent retry response.
- Specify retention based on plausible late retries, failure semantics and conflict behavior. Cover concurrent requests and crashes between key recording and side effects; ensure external effects are handled by downstream deduplication, transactional outbox or a reconciled workflow as appropriate. Verify with concurrent and post-commit-failure tests.`,
    exceptions: `- Some operations intentionally represent independent, repeated actions; callers may explicitly opt out of retry or provide unique intent per invocation. A genuinely enforced no-retry protocol or an operation with naturally idempotent effects may not need a separate token store; do not add one without a real duplicate-execution path.`,
    supportingPublications: [
        'software-engineering-at-google',
        'designing-data-intensive-applications',
        'microservices-antipatterns-pitfalls',
        'agent05-aws-builders-library-making-retries-safe-with-idempotent-apis-3bbeul',
        'agent05-stripe-blog-idempotency-1mzcgsb',
        'agent05-aws-builders-library-timeouts-retries-and-backoff-with-jitter-j4md22',
        'agent05-opensource-restful-api-guidelines-1tqn4co',
        'agent05-google-155-1kqlkby',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'designing-data-intensive-applications',
    'microservices-antipatterns-pitfalls',
    'company-amazon-aws',
    'company-stripe',
    'company-zalando',
    'company-google',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
