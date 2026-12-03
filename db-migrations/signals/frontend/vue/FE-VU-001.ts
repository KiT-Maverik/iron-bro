import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-001.md; original source remains immutable. */
const signal = {
    "slug": "frontend-vue-vue-computed-getter-has-side-effects",
    "name": "Vue Computed Getter Has Side Effects",
    "summary": "A Vue computed getter mutates state or triggers effects instead of purely deriving a value from reactive inputs.",
    "source": "ai",
    "category": "CRS",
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
    "problem": "A `computed()` getter performs a network request, writes to a store/ref, changes the DOM or mutates the source collection while evaluating a value. Computed getters are cached reactive derivations; their execution timing and frequency are not a reliable contract for effects.",
    "consequences": "Reads can unexpectedly modify unrelated state, cause reactivity cycles, reorder source arrays or trigger external work at surprising times. A cached result may hide the side effect until its dependencies change, making failures hard to reproduce.",
    "detection": "Review computed getters for assignments to reactive refs/objects, mutating array methods on source data, request initiation, DOM access and external API calls. Follow called helper functions, not just the getter body. Confirm the operation affects observable state or the outside world; allocation of a fresh local object and pure array transformations are not inherently side effects.",
    "remediation": "Keep the getter as a pure expression of its dependencies. Use a non-mutating array copy before sorting, or a pure transformation, if the view needs a different order. Move external synchronization to `watch`/`watchEffect` with a documented lifetime or to an event handler when interaction-triggered. If the value must be writable, model its setter explicitly rather than mutating a computed snapshot.",
    "exceptions": "A computed setter intentionally writes to source state when consumers assign to the computed ref; that is distinct from a getter mutating on read. Pure memoized computation and local temporary allocation are legitimate.",
    "supportingPublications": [
        "vuejs-guide-essentials-computed"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
