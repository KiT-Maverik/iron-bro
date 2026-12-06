import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "large-above-fold-images-without-layout-reservation",
  "name": "Large Above-Fold Images Without Layout Reservation",
  "summary": "Important images are inserted without intrinsic dimensions or a reliable reserved aspect ratio, moving page content when the image loads.",
  "source": "ai",
  "category": "UXP",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "The browser cannot allocate the final image box at first layout. Once image metadata and pixels arrive, text and controls below shift, especially under slow networks or variable media.",
  "consequences": "Users can lose their reading position or accidentally click moved controls; cumulative layout shift metrics may worsen.",
  "detection": "Inspect img and image-component rendered markup for width/height or aspect-ratio constraints. Throttle images and observe layout shifts in performance traces, excluding images already sized by stable CSS containers.",
  "recommendations": "Supply correct intrinsic dimensions or an aspect-ratio/size reservation, and keep responsive styles consistent. Measure CLS before/after at several viewports and verify image cropping and aspect behavior.",
  "exceptions": "A fixed-size parent reliably reserves space, or the image never participates in layout (e.g., decorative positioned background).",
  "supportingPublications": [
    "vercel-agent-skill-web-design-guidelines"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/web-design-guidelines/references/command.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
