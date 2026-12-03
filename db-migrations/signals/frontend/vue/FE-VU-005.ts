import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/vue/FE-VU-005.md; source ID is never a DB-generated identity. */
const signal = {
    "slug": "frontend-vue-vue-large-list-fully-rendered-despite-measured-cost",
    "name": "Vue Large List Fully Rendered Despite Measured Cost",
    "summary": "A Vue view mounts far more list DOM nodes than needed for the viewport, causing a demonstrated responsiveness problem.",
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
    "problem": "A page renders thousands of rows or complex nested list-item components simultaneously using `v-for`, although a user can view only a small portion at once. The rendering and layout cost scales with total list size rather than the visible subset.",
    "consequences": "Initial display, scrolling and subsequent updates may become slow due to DOM construction, layout and component overhead. Memory usage grows with off-screen instances.",
    "detection": "Measure representative list sizes and interaction latency in production-like conditions. Inspect rendered DOM node counts, browser performance traces and whether a large portion of content remains off-screen. Compare alternatives without assuming that list length alone establishes a performance defect; small, simple lists need not be virtualized.",
    "remediation": "When measurements justify it, use a compatible list-virtualization strategy that renders only visible/nearby items. Check stable keys, row-height assumptions, focus and keyboard navigation, screen-reader behavior, print/export requirements and scroll restoration. Pagination or progressive rendering may be better for content that must remain navigable as ordinary document structure. Re-profile the outcome.",
    "exceptions": "Short or inexpensive lists, print-friendly documents, accessibility-sensitive continuous content, and small bounded datasets may be better fully rendered. Virtualization adds complexity and can harm behavior when applied without a proven benefit.",
    "supportingPublications": [
        "vuejs-guide-best-practices-performance"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
