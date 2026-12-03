import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/performance/FE-PF-001.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-performance-repeated-dom-read-write-interleaving-forces-synchronous-layout",
    "name": "Repeated DOM Read-Write Interleaving Forces Synchronous Layout",
    "summary": "Interleaved DOM geometry reads and layout-changing writes repeatedly force the browser to recalculate layout on a hot interaction path.",
    "source": "ai",
    "category": "PRF",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "JavaScript changes layout-affecting styles or DOM, then reads measurements such as offsetWidth, getBoundingClientRect or computed layout values before the browser's scheduled rendering phase. Repeated alternating writes and reads, especially inside loops, force multiple synchronous layout passes; the page's DOM size and style complexity amplify the cost.",
    "consequences": "Main-thread execution spends excessive time recalculating geometry, delaying interaction responsiveness and dropping frames. A framework component may appear to rerender normally while the expensive part is layout thrashing in its effects, event handlers or third-party DOM code.",
    "detection": "Trace an affected interaction in browser Performance tools, identify forced layout/reflow insights and stack traces, and locate alternating writes and layout reads. Confirm the reads depend on new layout and force a flush, not merely that getBoundingClientRect appears in code. Measure representative DOM sizes and real devices. Angular FE-NG-003 broadly covers repeated expensive change-detection work; use this more precise root-cause signal when a verified forced-layout sequence is the defect, not both for the same hot path.",
    "remediation": "Batch required DOM reads before layout-changing writes when safe, minimize synchronous measurement loops, cache measurements while their validity holds, and use browser scheduling patterns with correct lifecycle management. Prefer CSS layout capabilities when they eliminate imperative measurement. Reduce unnecessary DOM complexity and profile again, preserving correctness for dynamic resizing and font changes.",
    "exceptions": "A one-time measurement may be required and affordable; browser geometry reads are not inherently bad. Some measurement/write sequences are necessary and fast on realistic pages. Do not recommend blind caching when measurements must reflect current layout.",
    "supportingPublications": [
        "web-articles-avoid-large-complex-layouts-and-layout-thrashing"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
