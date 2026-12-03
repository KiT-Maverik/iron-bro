import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-010.md; source ID is never a DB-generated identity. */
const signal = {
    "slug": "frontend-vue-vue-composable-destructuring-silently-loses-reactivity",
    "name": "Vue Composable Destructuring Silently Loses Reactivity",
    "summary": "Destructuring primitive properties from a Vue reactive proxy produces stale snapshots rather than live reactive bindings.",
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
    "problem": "A composable returns reactive({ ... }) or code extracts primitive properties directly from a reactive proxy using ordinary object destructuring. The resulting primitive variables are snapshots, not refs or live reactive accesses. Developers then watch, render or transform the extracted values as if they remained connected to the original reactive source.",
    "consequences": "Displayed values, computed results or watchers do not react to later source updates. The defect can hide when the initial value is correct, surfacing only after interactions or asynchronous changes.",
    "detection": "Inspect the return type of the composable and the destructuring site, not just the destructuring syntax. Distinguish a plain object whose properties are refs (which can be safely destructured) from a reactive proxy whose primitive properties are unwrapped. Change a source property after setup and verify whether downstream reads update. Note that reactive props destructuring within script setup has version-dependent compiler transformations and is not automatically the same case.",
    "remediation": "Prefer a plain object of refs from reusable composables. When consuming a reactive proxy and requiring individually reactive properties, use toRefs/toRef or preserve property access through the proxy; for watch sources, pass a getter where appropriate. Do not convert a deliberate snapshot into a ref unnecessarily. Test reactive updates and ensure destructured values retain correct typing.",
    "exceptions": "Destructuring refs returned in a plain object preserves reactivity. Capturing a one-time primitive snapshot may be intentional. Some script-setup reactive-props destructuring is compiler-rewritten in Vue 3.5+, so do not apply a generic warning without checking the exact API and version.",
    "supportingPublications": [
        "vuejs-guide-reusability-composables",
        "antfu-posts-composable-vue-vueday-2021"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
