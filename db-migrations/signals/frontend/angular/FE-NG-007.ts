import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/angular/FE-NG-007.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-angular-angular-effect-leaves-work-running-after-invalidation",
    "name": "Angular Effect Leaves Work Running After Invalidation",
    "summary": "An Angular effect starts a timer, request or other long-running task without cancelling it when the effect reruns or is destroyed.",
    "source": "ai",
    "category": "RLB",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "angular"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "Angular automatically manages the `effect()` instance created in an injection context, but tasks started inside its body can outlive a run. On input changes the effect executes again while a prior interval, delayed callback, request or other external task remains active. With `manualCleanup`, the `EffectRef` itself can also outlive its intended owner if it is never destroyed.",
    "consequences": "Old operations race with new ones, duplicate work accumulates, or callbacks retain stale values. A dangling manually managed effect can keep synchronizing beyond the desired scope.",
    "detection": "Trace each effect's runs and all resources or asynchronous operations created by them. Change source signals rapidly and destroy the owner; check whether previous tasks continue or write obsolete results. Look for `onCleanup` registration and, if `manualCleanup` is true, ownership of `EffectRef.destroy()`. This is distinct from FE-NG-001, which concerns using effects to *copy derived state*, and from FE-NG-002, which concerns RxJS subscriptions generally.",
    "remediation": "Register an `onCleanup` callback within the effect to clear timers, disconnect resources and cancel or invalidate pending work before the next run and at destruction. Keep the callback attached to the specific resource instance from that run. When using `manualCleanup`, give the `EffectRef` an explicit owner that calls `destroy()`. Test consecutive signal changes and owner teardown; move a pure calculation to `computed()` if no effect is needed at all.",
    "exceptions": "Pure synchronous logging or one-shot work with no retained side effect may not need cleanup. Some requests must intentionally finish even after an input change; keep their lifetime explicit and prevent obsolete UI updates. Angular's automatic destruction of the effect itself is already sufficient when no external work survives.",
    "supportingPublications": [
        "angular-guide-signals-effect"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
