---
id: FE-PF-002
name: "Critical LCP Resource Discovered or Prioritized Too Late"
summary: "A page's actual Largest Contentful Paint resource starts loading late because it is hidden from early discovery, incorrectly lazy-loaded or given ineffective priority."
source: ai
categories: ["frontend", "code-quality"]
languages: ["agnostic"]
frameworks: ["agnostic"]
supportingPublications:
  - title: "web.dev — Optimize Largest Contentful Paint"
    link: https://web.dev/articles/optimize-lcp
  - title: "Meta Engineering — Tech stack rebuild for a new Facebook.com"
    link: https://engineering.fb.com/2020/05/08/web/facebook-redesign/
reporter: null
---

# Critical LCP Resource Discovered or Prioritized Too Late

## Problem
The image or web-font resource responsible for the Largest Contentful Paint is not available to the browser's early resource discovery, or is intentionally deferred despite being in the initial viewport. For example, a hero image is loaded through late JavaScript/CSS, marked loading='lazy', or competes with unnecessarily high-priority noncritical assets. The optimal target is the measured LCP element, not every large image.

## Consequences
The main visible content appears substantially after HTML is available, increasing LCP and degrading users' perception of responsiveness. Adding universal preloads or high priorities may instead congest the network and make the critical resource slower.

## Detection
Measure representative page loads with DevTools/Lighthouse and field Core Web Vitals where available. Determine the actual LCP element in target viewports, split its timing into TTFB, resource load delay, resource load duration and element render delay, and inspect the waterfall for late resource start. Establish that earlier discovery/priority would address the measured bottleneck; do not equate any lazy-loaded image with a broken LCP.

For client-side route transitions, check whether code and data fetching are unintentionally serialized because the data-fetching module lives inside a lazy-loaded route bundle. This may delay useful content or critical resources beyond the initial visit. Measure the actual load dependency chain, then distinguish LCP from transition latency, which is not itself the same metric.


## Remediation
Make above-the-fold LCP resources discoverable in initial markup when feasible, avoid lazy-loading an actual LCP image, and apply a narrowly targeted preload or fetchpriority='high' hint if metrics show it helps. Optimize compression, image formats, responsive srcsets, server response and render blocking as appropriate for the identified bottleneck. Retest across devices and network classes rather than setting high priority everywhere.

When appropriate, expose route data and critical module dependencies early or preload them based on a measured navigation signal, rather than deferring all discoveries until the lazy component executes. Keep conditional prefetching selective so unused bundles do not saturate the network.


## Exceptions
Images below the fold should often remain lazy-loaded. Text LCP elements, cached resources and client-only page transitions have different critical paths. A preloaded or high-priority asset can waste bandwidth if it is not the LCP resource on the important viewport.

## Article author affiliation
The publication credits **Philip Walton** ([Google engineer](https://philipwalton.com/)) and **Barry Pollard** ([Google Chrome team](https://io.google/2024/speakers/barry-pollard/)). This states author affiliations, **not an observed finding at Google**.

## Additional first-party corporate case
**Meta Engineering** describes Facebook.com's 2020 frontend rebuild, including early resource discovery, JavaScript loading tiers and route code/data prefetching. That is a **documented Meta engineering case**, not evidence that every page with lazy modules has poor LCP. [Publication](https://engineering.fb.com/2020/05/08/web/facebook-redesign/).
