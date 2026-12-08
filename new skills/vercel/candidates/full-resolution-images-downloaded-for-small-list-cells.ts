import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "full-resolution-images-downloaded-for-small-list-cells",
  "name": "Full-Resolution Images Downloaded for Small List Cells",
  "summary": "React Native list cells request and decode source images substantially larger than the size needed on screen, multiplying transfer and memory costs across a feed.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "mobile"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react-native"
  ],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A mobile list displays a thumbnail-sized Image but provides the full-resolution asset URL. Setting the rendered React Native style size changes presentation, not necessarily downloaded bytes or decode allocation. Many simultaneously mounted cells can amplify that overhead.",
  "consequences": "Scroll jank, device memory pressure, higher data transfer and slow image display can affect feed users; underpowered devices are especially susceptible.",
  "detection": "On a representative mobile device and list dataset, inspect network responses for image byte sizes and source dimensions, compare them with rendered cell size multiplied by display density, and profile memory/scroll performance. Confirm whether CDN negotiation, caching or server-side resizing already serves a thumbnail for the actual request before reporting.",
  "recommendations": "Request a purpose-sized image variant using an image CDN, dedicated thumbnail endpoint or image-service transformation that preserves the intended crop and display density. Retain a full-resolution source only for zoom/detail views; verify sharpness, download volume, cache efficiency and scroll behavior on target devices.",
  "exceptions": "The image is intentionally zoomable at that point, a request already returns appropriate dimensions, or the existing cache and measured memory/transfer impact make variant creation unnecessary.",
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
