import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-006.md; source ID is never a DB-generated identity. */
const signal = {
    "slug": "frontend-vue-vue-asynchronously-created-watcher-outlives-its-component",
    "name": "Vue Asynchronously Created Watcher Outlives Its Component",
    "summary": "A Vue watcher created inside an asynchronous callback is not automatically associated with its component and continues observing after unmount.",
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
    "problem": "Vue automatically stops watchers created synchronously within component setup when the component unmounts. A watcher instead created after a timeout, promise resolution or another asynchronous callback may not be bound to that component's effect scope. Without manual disposal it can retain callbacks and reactive dependencies beyond the component's lifetime.",
    "consequences": "Every mount can add another watcher, producing duplicate requests, state updates or retained memory. A view may continue reacting to global state even after navigation away.",
    "detection": "Locate calls to `watch()` or `watchEffect()` nested inside `setTimeout`, event callbacks registered later, promise callbacks or code after an `await`. Confirm the watcher is actually created outside the component's synchronous setup scope and inspect whether its returned stop handle is called. Mount and unmount repeatedly while changing the watched source to verify lingering callbacks. Do not assume all asynchronous *watcher callbacks* are unbound: the timing of **watcher creation** is what matters. FE-VU-002 addresses cleanup of *work started by an owned watcher when invalidated*, not ownership of the watcher itself.",
    "remediation": "Create watchers synchronously in `setup()` / `<script setup>` and guard their body until required asynchronous data is ready. If delayed creation is truly necessary, retain the stop handle returned by `watch` or `watchEffect` and invoke it on unmount and on any earlier end-of-ownership event. Use a well-scoped effect owner and test disposal across repeated mounts.",
    "exceptions": "A watcher intentionally owned by a longer-lived store or service may legitimately outlive any given component. A watcher started asynchronously but explicitly disposed by its independent owner is not a defect. Merely using `async` *inside* an already synchronously created watcher does not imply a leak.",
    "supportingPublications": [
        "vuejs-guide-essentials-watchers"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
