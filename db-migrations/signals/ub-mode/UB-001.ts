import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/ub-mode/UB-001.md; provenance in adjacent notes. */
const signal = {
    slug: 'ub-mode-retryable-operation-repeats-a-non-repeatable-side-effect',
    name: 'Retryable Operation Repeats a Non-Repeatable Side Effect',
    summary:
        "An operation that can legitimately be replayed or delivered twice performs a non-repeatable effect without enforcing the contract's required deduplication or idempotency.",
    source: 'ai',
    category: 'RLB',
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A command, background job, webhook handler, message consumer, migration step or recovery routine can be executed again for the **same logical request** after delivery duplication, timeout, process restart or ambiguous acknowledgment. Its code repeats an externally consequential effect even though the supported operation contract requires a single logical result. Examples include charging one payment twice, allocating the same resource twice, sending duplicate one-time notifications or applying the same state transition again. The defect is **a reachable duplicate effect under an expected replay**, not merely the existence of a mutating endpoint.\n\nThis signal covers re-execution even when the first invocation **completed successfully** but its acknowledgment was lost. That is distinct from **CC-029**, where a failure leaves a _partially updated invalid state_. Concurrent races, if separately demonstrated, are covered by **CC-016**; do not report both for the same duplicate effect without independent evidence.',
    consequences:
        '- Replayed jobs or messages cause duplicate charges, inventory movements, emails, credits or external API calls.\n- A crash after committing an effect but before recording completion leads recovery to repeat the effect.\n- Retrying an ambiguous failure becomes unsafe; callers may be forced to choose between lost work and duplicate effects.',
    detection:
        'Establish the actual delivery/retry contract first: may a queue redeliver, a client retry a timed-out request, a worker resume from a checkpoint, or an operator rerun a script? Identify the **same logical operation** across attempts (request key, message ID, domain event, resource identity or migration version) and list its durable/external effects. Follow at least two execution paths: (1) two deliveries after a successful effect and (2) interruption after an effect is committed but before acknowledgment or completion is recorded. Inspect unique constraints, transactional deduplication, stored operation results, compare-and-set transitions, outbox/inbox records and downstream idempotency guarantees. **Confirm** an allowed replay can produce a second prohibited effect; naming a method `retry` or seeing a POST request is not enough. Test with controlled duplicate delivery or failpoint recovery when feasible.',
    remediation:
        "Define the logical operation identity and scope, then enforce idempotency at the owner of the effect. Depending on the system, use a unique domain constraint, persisted idempotency key with the prior result, conditional state transition, atomic job checkpoint, transactional inbox/outbox pattern, or a downstream API's verified idempotency contract. Make reservation, execution and completion records crash-safe; a process-local `seen` set or check-then-act without atomicity does not protect distributed retries. In particular, reserving a deduplication key **before** an external call can suppress a needed effect after a crash, while recording completion **after** that call can allow a duplicate. When the effect and deduplication record cannot commit atomically, rely on a verified downstream idempotency mechanism or explicitly design reconciliation for uncertain outcomes; do not promise end-to-end exactly-once delivery. Verify both repeated-success and crash-after-effect paths.",
    exceptions:
        'Some operations are **intentionally cumulative**: incrementing a counter, recording each distinct business transaction, sending every explicitly requested message, or appending an audit event per attempt may be correct. A duplicate request with a _different_ operation identity is not an idempotency violation. Operations behind proven at-most-once execution or naturally enforced uniqueness may already satisfy the contract. Exactly-once end-to-end effects are not generally guaranteed by an application-level retry loop; assess the real boundaries and the cost of deduplication before introducing extra state.',
    supportingPublications: ['ub-mode-guide-rev-3da62bf'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
