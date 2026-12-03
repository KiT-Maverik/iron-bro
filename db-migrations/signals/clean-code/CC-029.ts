import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-029.md; database identity is allocated on import. */
const signal = {
    slug: 'failure-path-leaves-partially-updated-state',
    name: 'Failure Path Leaves Partially Updated State',
    summary:
        'An abortable multi-step operation handles or propagates an error without preserving the state invariant its callers depend on.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'database'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A multi-step operation changes durable or shared state, acquires resources or begins an externally visible effect, and can fail after some steps succeed. Its catch, cleanup or return path does not either complete the intended state transition or establish an explicit, safe partial outcome. This is the **exception-safety and recovery contract** implied by the chapter's transaction analogy; it is not a rule that every function must have a try/catch.",
    consequences:
        '- A failed request leaves partially written files, leaked resources, inconsistent balances or corrupted domain state.\n- Retrying the same operation may duplicate completed side effects.\n- Callers believe the operation failed atomically even though some effects became visible.',
    detection:
        'Chapter 8 contrasts a convenient combined stack `pop` operation with a split query/command interface, but notes that C++ assignment failure during pop-and-return can leave the stack in an uncertain state. Inspect the actual mutation/return/failure ordering and recovery guarantee, rather than assuming that every command with a return value is incorrect. A documented atomic dequeue is a valid exception; an unrecoverable partially mutated state is the actionable finding.\nFor a supported failure-prone operation, list state changes, acquired resources, external side effects and the intended postconditions. Find failure points after each meaningful step (I/O error, validation rejection, cancellation, timeout, dependency failure). Trace catch/finally, rollback and retry behavior, including cancellation. Establish which state is observable after interruption and whether it satisfies a documented partial-success contract. **Confirm** a violating interleaving or an unguarded credible failure path; an early error before any mutation is not sufficient. Distinguish from **AR-014** (failure hidden by a success-like default) and **CC-016** (concurrent updates without required atomicity): the defect here is **failure recovery**, even under single-threaded execution.\n\nFor a completed operation that may later be **replayed** and repeat a prohibited external effect, prefer **UB-001** even if no partial invalid state occurs.',
    remediation:
        'Use appropriate atomic operations, database transactions, structured resource management or compensating actions to restore documented invariants. Make partial success explicit when rollback is impossible, and expose retry/idempotency semantics for remote side effects. Preserve the original failure cause in the reported error and verify cleanup on every exit path. Add focused fault-injection tests for failures after each significant state transition instead of merely asserting that an exception is thrown.',
    exceptions:
        'Best-effort batch processing, append-only logs, streaming interfaces, resumable jobs and distributed sagas may deliberately expose partial progress. They are correct when the contract, observability, recovery and retry semantics account for incomplete operations. Do not introduce expensive global transactions where local idempotent recovery is safer.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e', 'ub-mode-guide-rev-3da62bf'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
