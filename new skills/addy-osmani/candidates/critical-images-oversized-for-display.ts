import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "critical-images-oversized-for-display",
  "name": "Critical Images Delivered at Excessive Transfer Size",
  "summary": "Images visible early in a page transfer substantially more pixels or bytes than the viewport requires, delaying critical rendering.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A single original-resolution hero or card image may be sent at all viewport sizes, with missing responsive sources, poor compression, inefficient formats or unreserved dimensions. The relevant test is whether the asset is on the loading-critical path.",
  "consequences": "Large downloads and image decoding can worsen Largest Contentful Paint and cellular data use, while missing intrinsic sizing may cause layout shifts. Effects vary by cache and device conditions.",
  "detection": "Inspect actual network transfers on mobile and desktop and compare intrinsic versus rendered sizes, compression, source selection, dimensions and LCP attribution. Test slow connections and identify the true LCP resource. Exclude high-resolution assets fetched on demand for zoom.",
  "recommendations": "Provide responsive srcset/sizes or a framework image pipeline, an appropriate modern format and explicit aspect ratio/dimensions. Prioritize the real critical image and defer below-fold assets. Compare transfer bytes, LCP and visual fidelity using equal test conditions.",
  "exceptions": "High-DPI screens, zoomable images, editorial art and archival downloads may require large assets. Do not rewrite formats if measured delivery is already adequate.",
  "supportingPublications": [
    "addy-osmani-agent-skill-performance-optimization",
    "addy-osmani-agent-skill-frontend-ui-engineering"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/performance-optimization/SKILL.md",
    "skills/frontend-ui-engineering/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
