import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/angular/FE-NG-006.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-angular-angular-rxjs-teardown-fails-across-higher-order-operators",
    "name": "Angular RxJS Teardown Fails Across Higher-Order Operators",
    "summary": "A stream's destroy notifier completes only its outer observable while a higher-order operator retains a live inner subscription.",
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
    "problem": "An Angular component or service uses a teardown operator such as `takeUntil` or `takeUntilDestroyed`, but places it *before* a higher-order flattening operator such as `switchMap` or `mergeMap`. Completion of the outer observable does not in general mean a still-active inner stream is unsubscribed; subsequent inner emissions can survive the owner's destruction.",
    "consequences": "A component that appears protected by a destroy notifier keeps receiving interval, event or socket emissions. The retained inner work may update dead UI, call services and hold memory. A reviewer can incorrectly pronounce a chain safe merely because it contains a teardown operator.",
    "detection": "Inspect the entire pipe from source to final subscriber, especially flattening and resubscription operators. Determine which subscriptions still exist after the destroy notification and reproduce teardown with a long-lived inner observable; use a teardown spy or subscription log. Verify that the problem is an active *inner* observable after the outer completes. FE-NG-002 covers ownership without an effective teardown; use this more specific ID when operator placement causes an apparently protected chain to leak.",
    "remediation": "Place `takeUntilDestroyed`/`takeUntil` where it terminates the intended chain after the relevant higher-order operator, subject to the semantics of all later operators. Consider a scoped cancellation operator inside an inner observable if distinct inner lifetimes require it. Do not blindly make every teardown operator the last operator: operators like `finalize` can follow for legitimate teardown processing. Add a regression test asserting the inner stream is unsubscribed on destruction.",
    "exceptions": "Some flattening chains contain only finite inner streams that complete immediately, or have an independent cancellation contract. An upstream teardown may be intentional if current inner work is required to finish after the outer source stops. Evaluate the business lifetime and observable semantics, not the mere ordering pattern.",
    "supportingPublications": [
        "decodedfrontend-tackling-angular-subscriptions-with-rxjs",
        "angular-ecosystem-rxjs-interop-take-until-destroyed"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
