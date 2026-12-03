import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-019.md. */
const signal = {
    slug: 'inconsistent-callback-completion-timing',
    name: 'Inconsistent Callback Completion Timing',
    summary:
        "One callback API invokes completion synchronously on some paths and asynchronously on others, breaking a caller's ordering assumptions.",
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['types', 'api'],
    architectureStyles: [],
    languages: ['javascript', 'typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A callback-based operation sometimes calls its callback immediately (for example, on a cache hit) and sometimes defers it until a network or file operation completes. The caller assumes the callback always runs later, or always runs immediately, and performs a state change in the wrong order. For instance, a request function may mark status as `success` in the callback and then unconditionally set it back to `loading` after the invocation, leaving cached requests stuck in the wrong state.\n\nThis is a **path-dependent timing contract** problem, not a blanket ban on callback APIs or a requirement to use `async` syntax for every Promise-returning function.',
    consequences:
        "- Fast cache paths and slower I/O paths produce contradictory state transitions for the same API.\n- Order-dependent tests may pass only when the mocked operation always defers completion.\n- Errors, lifecycle state and follow-up operations become difficult to reason about because callbacks execute in different phases of the caller's own work.",
    detection:
        '1. Locate callback functions that are invoked directly on one branch and later by event-loop/I/O completion on another; cache-hit/miss, in-memory fallback and validation fast paths are useful search points.\n2. Trace caller-side code immediately before and after invoking the callback API. Check whether callback effects (such as updating status, resolving/rejecting, releasing resources or notifying listeners) are overwritten by subsequent synchronous statements.\n3. Test both immediate and delayed completion under identical intended inputs and verify a meaningful difference in a promised invariant, order of events or outcome.\n4. Determine whether the documented API explicitly permits immediate or deferred callbacks and whether callers correctly handle both. Do not label mixed timing defective if the contract and all relevant consumers safely allow it. For a hidden general call-order prerequisite, consider CC-018; use one finding for the same root cause.',
    remediation:
        'Make the callback timing contract consistent where possible, or migrate the boundary to an explicit Promise-returning operation with `async`/`await` so callers establish their preconditions before awaiting completion. Alternatively, move caller state initialization before invoking the possibly synchronous callback and document the permitted scheduling. Preserve existing cancellation, error and concurrency behavior, and verify that sequential `await` operations are not introduced where independent work should remain concurrent. Add tests exercising cache hits and misses and both timing paths.',
    exceptions:
        'Some low-level APIs intentionally support immediate completion or define callbacks as synchronous (such as certain visitors); those are valid when consumers use the contract correctly. A direct `.then()` chain can be readable, and `async` functions are not inherently more correct than carefully composed Promises. Do not change observable timing without reviewing compatibility.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
