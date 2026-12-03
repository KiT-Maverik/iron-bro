import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/angular/FE-NG-003.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-angular-angular-change-detection-performs-repeated-expensive-work",
    "name": "Angular Change Detection Performs Repeated Expensive Work",
    "summary": "An Angular template or frequently invoked lifecycle hook repeats expensive work or forces browser layout during change detection.",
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
        "angular"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "Angular evaluates template expressions and runs relevant lifecycle hooks as part of change detection. A template method/getter that sorts a large collection or builds complex objects may run repeatedly when inputs have not changed. Expensive work in `ngDoCheck`, `ngAfterContentChecked` or `ngAfterViewChecked` also blocks change detection. Layout reads/writes in hot hooks can force synchronous reflow or repaint.",
    "consequences": "Unrelated UI changes pay repeated CPU and browser-layout costs, degrading input responsiveness and frame rate. Unnecessary allocations may defeat downstream identity optimizations. A single costly hook can slow the entire synchronous update path.",
    "detection": "Profile representative interactions with Angular DevTools and browser performance tools. Locate expensive time in templates, lifecycle hooks or forced layout; confirm it occurs repeatedly during unrelated updates. Inspect heavy computations and interleaved layout reads/writes, and verify cost before declaring a template method defective. FE-NG-004 covers bad item identity in `@for` rather than expensive computation.",
    "remediation": "First improve the algorithm and reduce work on the hot path. Move expensive pure derivations into appropriately invalidated `computed()` signals, pure pipes or view-model caches. Avoid repeated synchronous layout reads/writes in hooks; batch or relocate necessary measurements. Consider optimizing the change-detection boundary when appropriate, then re-profile and verify correctness.",
    "exceptions": "Cheap templates and lifecycle hooks are normal. Some measurements and genuinely changing expensive inputs are necessary. Do not introduce caching or restructure change detection without a demonstrated benefit and reliable invalidation.",
    "supportingPublications": [
        "angular-best-practices-slow-computations"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
