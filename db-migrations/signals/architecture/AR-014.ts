import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'silent-failure-suppression',
    name: 'Silent Failure Suppression',
    summary: 'Catch blocks and fallback values hide errors instead of exposing actionable failures.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A thrown exception, rejected promise, error return, timeout or partial failure is swallowed or transformed into an ordinary success-shaped result without an intentional and visible contract for degraded behavior. Callers cannot distinguish valid absence from failed retrieval, or committed work from an operation that silently stopped. This applies to status-returning APIs as well as catch blocks; the mechanism is **lost consequential failure semantics**, not the mere absence of a log message.`,
    consequences: `- Callers may act on stale, incomplete or fabricated data as if an operation succeeded, spreading corruption or preventing effective recovery.
- Lost errors impede diagnosis and can silently violate availability, data-integrity, authorization or transaction guarantees.
- Fallback mechanisms can fail differently from the normal path and remain untested under realistic fault or load conditions.`,
    detection: `Locate fallback branches that turn dependency failure into a success-like default, stale value or alternate mechanism. Check that callers can distinguish reduced-mode operation, that the fallback has an explicit correctness contract, and that failure-injection tests exercise it at realistic scale. A fallback that preserves domain semantics and exposes degraded status is not necessarily error suppression.

Database API calls may return an error/status object instead of throwing. Trace connection, prepare, execute, fetch and transaction completion; distinguish failure from a legitimate empty result or end of iteration. Confirm a failure can continue as apparent success. Centralized exception propagation is acceptable when the error is handled at an appropriate boundary.

**Masking-versus-suppression check (Ousterhout, Chapter 10):** low-level retries, redundancy or internal recovery can legitimately hide transient faults only when the operation still fulfills its contract or reliably reports a terminal failure. Trace lost messages, timeouts, cancellation, partial state and peer failure to determine whether a success-shaped outcome hides information callers need. Evaluate retry bounds, caller deadlines, availability guarantees and idempotency; indiscriminate exception swallowing is not safe error masking.`,
    remediation: `Define which specific failures the operation can legitimately absorb while still meeting its contract, and which must reach the caller or an authoritative recovery boundary. For consequential failures, propagate a typed error/result or an explicitly observable degraded status; preserve cancellation and caller deadlines. Bound retries, use backoff where appropriate, and do not repeat non-idempotent operations without deduplication or transaction guarantees. Prefer improving primary-path reliability to adding an untested alternate algorithm. Verify with fault injection, including timeouts, partial writes and failed recovery. Keep operator diagnostics restricted and redact secrets before logging.

**Database-specific application:** distinguish success, no matching row, constraint/validation rejection and operational error using the driver's actual contract. Handle failures from connection, prepare, execute, fetch and commit; roll back failed transactions as required. A failed query must not return an ordinary empty result, and a failed commit must not look successful. Verify these paths using controlled test database faults.`,
    exceptions: `- Best-effort telemetry, opportunistic cache reads and optional enrichment may intentionally suppress a specific expected failure when the resulting degraded behavior is part of the published contract and remains observable to operators.
- A fallback to stale or alternate data is acceptable where its freshness, correctness and availability limits are explicitly validated; it should not impersonate an authoritative successful result when callers must know that the primary operation failed.
- Error handling at a higher centralized boundary is valid if errors are actually propagated to that boundary rather than silently lost.`,
    supportingPublications: [
        'code-complete-2e',
        'agent05-aws-builders-library-avoiding-fallback-in-distributed-systems-g6epgz',
        'sql-antipatterns',
        'a-philosophy-of-software-design',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'company-amazon-aws',
    'sql-antipatterns',
    'a-philosophy-of-software-design',
] as const satisfies readonly SignalSetSlug[];
export default signal;
