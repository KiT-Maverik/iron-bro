import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "layout-recalculation-on-every-animation-frame",
  "name": "Layout Recalculation on Every Animation Frame",
  "summary": "A high-frequency mobile animation changes layout-affecting properties, forcing repeated measurement instead of compositor-only drawing.",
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
  "problem": "Animating height, margin, position or other layout properties can reflow surrounding views on each frame. The cost becomes visible in complex screens or while the UI thread is busy.",
  "consequences": "Dropped animation frames and sluggish gestures can degrade perceived responsiveness; replacing layout movement with transforms incorrectly can leave hit areas or surrounding layout in the wrong place.",
  "detection": "Profile the animation on a target device and inspect animated styles for width, height, top, margin or padding. Correlate dropped frames with layout calculations rather than assuming every layout animation is slow.",
  "recommendations": "Where the visual effect permits, animate transform/opacity and reserve stable layout space; use platform-supported layout transitions when surrounding layout must actually change. Verify hit testing, accessible bounds and frame rates.",
  "exceptions": "The animation must reflow siblings, is already smooth under target load, or native layout animation provides the required behavior without measurable degradation.",
  "supportingPublications": [
    "vercel-agent-skill-react-native-skills"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-native-skills/rules/animation-gpu-properties.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
