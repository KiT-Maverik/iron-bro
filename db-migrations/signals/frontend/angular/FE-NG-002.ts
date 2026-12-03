import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/angular/FE-NG-002.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-angular-angular-subscription-outlives-its-intended-owner",
    "name": "Angular Subscription Outlives Its Intended Owner",
    "summary": "A long-lived RxJS subscription persists after its Angular component, directive or service scope should stop observing it.",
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
    "problem": "An Angular component or directive manually subscribes to an observable but does not account for the subscription's lifetime. Long-lived streams such as route events, DOM events, intervals and shared hot observables may continue emitting after the view or other intended owner is destroyed.",
    "consequences": "Retained callbacks can duplicate requests, update obsolete state and hold references longer than intended. Reentering a route may accumulate subscribers, increasing memory and work.",
    "detection": "Locate imperative `subscribe()` calls and identify the observable's completion behavior, teardown path, consumer lifetime and ownership. Navigate away, recreate the view and check subscription counts or duplicate actions. Do not assume every `subscribe()` leaks: one-shot completing streams and provider-owned subscriptions may be safe. Verify whether `AsyncPipe`, `toSignal()` or a framework-managed resource already owns cleanup.",
    "remediation": "Prefer `AsyncPipe` for template consumption and `toSignal()` where the intended abstraction is a signal and lifecycle integration is appropriate. For imperative subscriptions, use `takeUntilDestroyed()` with the correct `DestroyRef` or another explicit teardown tied to the actual owner. Review ownership carefully when a service is singleton-scoped versus component-provided; verify disposal with lifecycle tests.",
    "exceptions": "A finite observable that completes without retained resources may require no extra unsubscription. An application-wide service may intentionally own a subscription for its full lifetime; destroying every component must not terminate its shared resource.",
    "supportingPublications": [
        "angular-ecosystem-rxjs-interop-take-until-destroyed"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
