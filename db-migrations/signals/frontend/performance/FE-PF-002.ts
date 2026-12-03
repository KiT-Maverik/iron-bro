import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/performance/FE-PF-002.md; citation slugs are agent candidates until the integrator accepts them. */
const signal = {
    "slug": "frontend-performance-critical-lcp-resource-discovered-or-prioritized-too-late",
    "name": "Critical LCP Resource Discovered or Prioritized Too Late",
    "summary": "A page's actual Largest Contentful Paint resource starts loading late because it is hidden from early discovery, incorrectly lazy-loaded or given ineffective priority.",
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
    "problem": "The image or web-font resource responsible for the Largest Contentful Paint is not available to the browser's early resource discovery, or is intentionally deferred despite being in the initial viewport. For example, a hero image is loaded through late JavaScript/CSS, marked loading='lazy', or competes with unnecessarily high-priority noncritical assets. The optimal target is the measured LCP element, not every large image.",
    "consequences": "The main visible content appears substantially after HTML is available, increasing LCP and degrading users' perception of responsiveness. Adding universal preloads or high priorities may instead congest the network and make the critical resource slower.",
    "detection": "Measure representative page loads with DevTools/Lighthouse and field Core Web Vitals where available. Determine the actual LCP element in target viewports, split its timing into TTFB, resource load delay, resource load duration and element render delay, and inspect the waterfall for late resource start. Establish that earlier discovery/priority would address the measured bottleneck; do not equate any lazy-loaded image with a broken LCP.",
    "remediation": "Make above-the-fold LCP resources discoverable in initial markup when feasible, avoid lazy-loading an actual LCP image, and apply a narrowly targeted preload or fetchpriority='high' hint if metrics show it helps. Optimize compression, image formats, responsive srcsets, server response and render blocking as appropriate for the identified bottleneck. Retest across devices and network classes rather than setting high priority everywhere.",
    "exceptions": "Images below the fold should often remain lazy-loaded. Text LCP elements, cached resources and client-only page transitions have different critical paths. A preloaded or high-priority asset can waste bandwidth if it is not the LCP resource on the important viewport.",
    "supportingPublications": [
        "web-articles-optimize-lcp",
        "engineering-fb-2020-05-08-web-facebook-redesign"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["company-meta"];
export default signal;
