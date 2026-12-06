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
  "problem": "A page delivers an early visible hero or card image at much higher pixel density or byte size than its actual rendered size and device density require. Missing responsive source selection, inefficient compression or format choice can keep this image on the critical loading path even when layout space is correctly reserved. The issue is unnecessary transfer and decode work, not whether the image has width and height attributes.",
  "consequences": "If the transferred image is unnecessarily large, network download and decoding may postpone its rendering and worsen Largest Contentful Paint on affected devices or connections. Users can consume excess mobile data and bandwidth; cache behavior and measured image priority determine actual impact. Layout shift from missing dimensions is a separate independent failure mechanism.",
  "detection": "For representative viewport widths and device pixel ratios, inspect the actual image response dimensions and bytes, rendered CSS size, selected srcset/sizes candidate, image decoding time and LCP attribution. Confirm a meaningful overfetch under a realistic network profile; do not classify missing intrinsic dimensions alone, which requires a separate layout-stability review.",
  "recommendations": "Appropriately sized responsive image variants, efficient compression and compatible formats may reduce critical transfer and decode cost. Prioritize the measured LCP image, retain the detail asset where zoom is intentional, and compare transfer size, image quality and LCP under the same conditions before deciding on delivery changes.",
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
