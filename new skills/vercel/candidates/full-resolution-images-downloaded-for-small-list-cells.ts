import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "full-resolution-images-downloaded-for-small-list-cells",
  "name": "Full-Resolution Images Downloaded for Small List Cells",
  "summary": "Small feed thumbnails download and decode source images far larger than their display size.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "mobile",
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react-native"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "The UI scales down a multi-megapixel image after fetching it for a tiny row, while dozens of cells can load at once. CSS or React Native style width does not reduce transferred bytes or decode work.",
  "consequences": "Scroll jank, device memory pressure, higher data transfer and slow image display can affect feed users; underpowered devices are especially susceptible.",
  "detection": "Compare source image dimensions and bytes with the rendered thumbnail dimensions and device pixel ratio. Inspect network requests and memory/scroll traces for a representative list, checking whether an image service already resizes responses.",
  "remediation": "Request cached resized variants from an image CDN or backend at a sensible density, and use an image component with caching/placeholders as appropriate. Verify visual sharpness, memory and downloaded bytes.",
  "exceptions": "A single zoomable image intentionally needs full resolution, thumbnails are already appropriately sized, or client image cache amortizes negligible overhead.",
  "supportingPublications": [
    "vercel-agent-skill-react-native-skills"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-native-skills/rules/list-performance-images.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
