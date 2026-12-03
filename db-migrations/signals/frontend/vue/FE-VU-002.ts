import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-002.md; original source remains immutable. */
const signal = {
    "slug": "frontend-vue-vue-watcher-lets-superseded-work-continue",
    "name": "Vue Watcher Lets Superseded Work Continue",
    "summary": "A Vue watcher starts asynchronous work or persistent timers that remain active after the watched source changes.",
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
        "vue"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "Each change to a watched ref starts a request, timeout, subscription or other operation, but previously started work is not cancelled or invalidated when the watcher runs again. A late response or old timer can act on values that are no longer current. This can occur even for a watcher correctly owned by its component.",
    "consequences": "Out-of-order responses overwrite current results; timers or listeners accumulate and produce duplicate work. Rapid interactions often expose the defect.",
    "detection": "Find `watch`/`watchEffect` callbacks that start long-running work and reproduce a second source change before the first operation finishes. Check whether obsolete work can still write state or affect a service and whether a cleanup or result guard is required. Do not flag a watcher merely for having no cleanup if its work is immediate and independent. FE-VU-006 separately covers *asynchronously created watchers not bound to component ownership*; do not report that lifetime defect twice.",
    "remediation": "Use the watcher-provided `onCleanup` callback or, in Vue 3.5+, `onWatcherCleanup()` to cancel or invalidate previous work. `onWatcherCleanup()` must be called during the synchronous portion of a watcher callback, never after `await`; the callback-supplied `onCleanup` follows its own binding semantics. Abort requests where supported, ignore stale completions otherwise, and clear timers/listeners on invalidation. Test rapid consecutive changes.",
    "exceptions": "Independent operations that intentionally must all finish may not be cancelled. One-shot synchronous work requires no cleanup. Do not demand `onWatcherCleanup()` before Vue 3.5.",
    "supportingPublications": [
        "vuejs-guide-essentials-watchers",
        "michaelnthiessen-bulletproof-watchers-in-vue"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
