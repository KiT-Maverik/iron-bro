import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-007.md; source ID is never a DB-generated identity. */
const signal = {
    "slug": "frontend-vue-vue-async-watcheffect-misses-dependencies-read-after-await",
    "name": "Vue Async watchEffect Misses Dependencies Read After Await",
    "summary": "A `watchEffect` accesses reactive data only after an asynchronous suspension, so changes to that data do not trigger the expected rerun.",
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
    "problem": "`watchEffect()` tracks reactive properties accessed during its synchronous execution. When an async effect first reads a ref or reactive property after the first `await`, that read is not registered as a dependency. Developers may assume all reactive reads inside the function will automatically resubscribe the effect.",
    "consequences": "When the late-read ref changes, the watcher does not rerun, leaving fetched data, derived external state or side effects stale. Moving an `await` can silently change which dependencies trigger the operation.",
    "detection": "Examine `async` functions passed to `watchEffect` and note the first suspension point. Trace whether each value expected to trigger the effect is accessed synchronously before that point; trigger a change to a value first read after `await` and confirm whether the effect reruns. Avoid reporting intentional snapshot reads or an effect that already tracks a separate relevant source. FE-VU-002 covers stale async *completions* after a rerun; this signal covers *missing triggers*.",
    "remediation": "Read required reactive sources before the first `await` and capture the resulting values for the async operation, or replace `watchEffect` with `watch(explicitSource, callback)` for clear dependency control. Combine with cleanup/invalidation when rapid changes can race; preserve the chosen execution semantics and test late-source updates.",
    "exceptions": "A value intentionally sampled only when another tracked source changes does not need to be a dependency. A synchronous `watchEffect`, or an async effect with all relevant dependencies read before suspension, is not affected. `watch` with explicit sources has different dependency semantics and should not be reported under this condition.",
    "supportingPublications": [
        "vuejs-guide-essentials-watchers"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
