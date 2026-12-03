import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/performance/FE-PF-004.md; original source has not been modified. */
const signal = {
    "slug": "frontend-performance-unmounted-ui-retained-through-javascript-references",
    "name": "Unmounted UI Retained Through JavaScript References",
    "summary": "Navigated-away UI objects and detached DOM remain strongly reachable, causing memory to accumulate across repeat visits.",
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
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "After a route, tab or component is removed, its DOM nodes, state or framework-internal objects remain reachable through an unintended reference chain. Typical roots include long-lived registries, closures, global listeners, retained promises, shared caches, third-party widgets or forgotten subscriptions. The key defect is proven retention of no-longer-needed object graphs, not the mere use of a listener or cache.",
    "consequences": "Repeated navigation raises retained heap size, slows interactions and may eventually trigger tab reloads or out-of-memory crashes. A small retained root can keep an entire large component tree alive. Leak severity can depend on the length and pattern of a real browsing session.",
    "detection": "Reproduce a deterministic visit → interact → leave → return scenario, allow garbage collection, and compare multiple heap snapshots or use a scenario tool such as MemLab. Find a retained object that should have been released, trace its shortest strong path to a GC root, and link that path back to actual ownership code. Compare after warm-up and avoid classifying deliberate caches, devtool references, or temporarily retained allocations as leaks. React FE-RE-002 and Vue FE-VU-006 cover specific lifecycle cleanup failures; report this generic signal when retained *object graphs* are the evidenced mechanism or when no framework-specific signal fits.",
    "remediation": "Remove unintended strong references at the correct owner boundary: unregister global listeners and callbacks, dispose widgets, terminate subscriptions, clear stale registry entries or apply appropriate cache eviction. Prefer weak ownership only where semantics justify it; WeakRef is not a substitute for explicit lifetime management. Verify repeated navigation stabilizes retained heap and required caches still work.",
    "exceptions": "The app may intentionally cache an offscreen view for quick re-entry, retain bounded historical data, or keep a singleton resource for its full lifetime. Snapshot fluctuations, delayed GC and framework dev builds can mimic growth. Require a reproducible unjustified retention path before claiming a leak.",
    "supportingPublications": [
        "engineering-fb-2022-09-12-open-source-memlab"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-meta"];
export default signal;
