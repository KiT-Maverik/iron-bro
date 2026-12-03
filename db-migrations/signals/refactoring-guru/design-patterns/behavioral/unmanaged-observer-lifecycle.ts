import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/behavioral/unmanaged-observer-lifecycle.md; historical RG-DP-010 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-unmanaged-observer-lifecycle',
    name: 'Unmanaged Observer Lifecycle',
    summary: 'Event subscriptions outlive their consumers or are registered repeatedly without matching cleanup.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An object registers an event listener, store subscription or message handler during mounting or initialization but fails to unsubscribe when its consumer is destroyed or reinitialized. Each new lifecycle can add another callback, or an event source retains references to objects that should have been released. This is a lifecycle defect rather than an argument against the Observer pattern.',
    consequences:
        'Callbacks run multiple times, memory and resources leak, disposed UI or service instances receive updates and stale closures write obsolete state. Under repeated reconnect or render cycles the effect compounds.',
    detection:
        'Inspect subscription APIs, registration paths, component mounts, service startup and reconnect loops. Trace disposer/unsubscribe handles and ensure cleanup runs on normal, error and cancellation paths. Repeatedly create and dispose a subscriber, then emit one event; check listener count, callback multiplicity and retained references. Verify the source actually outlives the consumer and the subscription is still active; absence of an explicit `unsubscribe()` call is not sufficient when the framework, weak listener or one-shot API handles teardown. Account for framework-managed lifetime and weak listeners before reporting. In React, distinguish `FE-005` (unnecessary effect-driven state derivation) from a genuinely required external subscription whose cleanup or registration is faulty; do not report both for the same effect without independent evidence.\n\n**Canonical finding selection:** For a proven React Effect subscription teardown failure, prefer FE-RE-002; for an Angular RxJS owner lifetime, FE-NG-002; for a Vue watcher lifetime, FE-VU-006 when creation timing is the root cause. Use this general signal for other Observer/event-emitter implementations or a framework-independent lifecycle mechanism. Do not raise a generic and a framework-specific finding for the same retained subscription; separately report only independently evidenced problems.',
    remediation:
        'Pair registration with deterministic teardown using framework cleanup hooks, disposables, abort signals or scoped subscription managers. Make repeated initialization idempotent, and ensure callbacks are removed before owners are invalid. Check the cleanup function is registered on *every* initialization path, including effect dependency changes and reconnect failures. Test mount/unmount cycles, reconnects and exception paths; where the source outlives the consumer by design, use a supervised lifetime rather than relying on garbage collection.',
    exceptions:
        'Application-lifetime listeners and subscriptions owned by a stable process-level service may not need teardown before shutdown. Libraries can manage cleanup automatically; do not demand redundant manual unsubscription when lifetime is already guaranteed.',
    supportingPublications: ['refactoring-guru-design-patterns-observer'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
