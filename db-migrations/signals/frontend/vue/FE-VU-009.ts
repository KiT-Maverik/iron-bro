import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-009.md; source ID is never a DB-generated identity. */
const signal = {
    "slug": "frontend-vue-vue-deep-reactivity-imposes-unnecessary-large-data-overhead",
    "name": "Vue Deep Reactivity Imposes Unnecessary Large-Data Overhead",
    "summary": "A large effectively immutable dataset is deeply proxied and tracked despite no need for nested reactive mutations, and profiling shows excessive overhead.",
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
    "problem": "Vue's deep reactive proxies are convenient for ordinary mutable state, but very large arrays of nested objects can perform substantial tracking work across many property accesses. When the application treats this dataset as immutable and only replaces it wholesale, deep dependency tracking may provide no value relative to its cost.",
    "consequences": "Rendering, filtering or traversal of very large structures consumes extra CPU in proxy traps, increasing UI latency. A naive change to shallow reactivity can also introduce correctness failures if the code actually depends on nested mutations.",
    "detection": "Profile a representative large immutable dataset and the hot interaction path, including nested property access counts and wall-clock cost. Establish that the structure is effectively immutable and that deep proxy tracking, rather than DOM volume or expensive application logic, materially contributes to the slowdown. FE-VU-004 concerns `deep: true` watcher traversal; this finding concerns the cost of **deep reactive access** even without a deep watcher. FE-VU-005 concerns excessive **rendered DOM**, not proxy overhead.",
    "remediation": "When verified, consider `shallowRef` or `shallowReactive` at the appropriate ownership boundary and treat nested values as immutable; update by replacing the root or otherwise respecting the chosen shallow-update contract. Document which operations no longer trigger nested reactivity, adapt update paths and tests, then re-profile. Do not apply shallow APIs purely because an object is nested.",
    "exceptions": "Normal-sized objects rarely justify this optimization. Code that needs observable in-place nested edits may require deep reactivity; converting it without redesigning update semantics would introduce bugs. Data sets without measured reactivity overhead should retain the simpler model.",
    "supportingPublications": [
        "vuejs-guide-best-practices-performance"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
