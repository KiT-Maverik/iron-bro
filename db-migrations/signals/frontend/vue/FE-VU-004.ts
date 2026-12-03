import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-004.md; original source remains immutable. */
const signal = {
    "slug": "frontend-vue-vue-deep-watch-traverses-large-state-without-need",
    "name": "Vue Deep Watch Traverses Large State Without Need",
    "summary": "A deep watcher observes a large reactive graph even though only a small subset of changes is relevant.",
    "source": "ai",
    "category": "PRF",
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
    "problem": "A `deep: true` watcher or equivalent deep reactive-source observation recursively traverses large, nested structures for tracking even when the reaction only needs a small set of fields. The depth and shape of the object graph can make dependency collection unnecessarily expensive.",
    "consequences": "Large datasets or frequent mutations cause avoidable reactive traversal and callback execution, increasing CPU use and making dependency behavior difficult to explain. Deep watchers can also be surprising because nested mutations may report the same object as old and new values.",
    "detection": "Find deep watchers, inspect the size, update frequency and ownership of the watched graph, and determine which exact fields the callback uses. Profile representative interactions before treating traversal cost as problematic; check whether a direct source getter or narrower ref would suffice. Do not assume that a shallow watcher is semantically equivalent if nested changes are required.",
    "remediation": "Watch the smallest meaningful reactive sources or an explicit derived projection. Where available and justified by project version, configure a bounded deep traversal rather than an unrestricted one; preserve detection of all relevant nested changes. For immutable data, consider replacement-driven observation. Measure before and after to confirm benefit and correctness.",
    "exceptions": "Deep watching is appropriate when the action genuinely depends on arbitrary nested changes, such as an editor tracking changes across a bounded form. Small stable graphs may have negligible cost. Do not remove necessary observation only for stylistic consistency.",
    "supportingPublications": [
        "vuejs-guide-essentials-watchers"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
