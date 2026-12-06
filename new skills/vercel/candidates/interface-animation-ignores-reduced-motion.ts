import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "interface-animation-ignores-reduced-motion",
  "name": "Interface Animation Ignores Reduced Motion",
  "summary": "Nonessential page or component animations continue at full intensity when a user requests reduced motion.",
  "source": "ai",
  "category": "ALY",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [
    "react",
    "nextjs"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "View transition pseudo-element animations, CSS keyframes or scripted movements run without a prefers-reduced-motion alternative. Users who rely on this setting receive motion contrary to their preference.",
  "consequences": "Navigation and scrolling can become uncomfortable or disorienting for motion-sensitive users, and affected interfaces may fail accessibility expectations.",
  "detection": "Inspect CSS, Web Animations API calls and view-transition rules for a reduced-motion branch. Emulate prefers-reduced-motion: reduce on major interactions and verify that movement stops or substantially decreases without hiding important content.",
  "remediation": "Provide no-motion or low-motion alternatives in a media query and JS preference handling when needed; preserve state feedback and usable navigation. Test both preference modes and dynamic setting changes.",
  "exceptions": "An animation is essential to convey the operation and a suitably reduced alternative still communicates it; instantly hiding essential context is not an acceptable replacement.",
  "supportingPublications": [
    "vercel-agent-skill-react-view-transitions",
    "vercel-agent-skill-web-design-guidelines"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-view-transitions/SKILL.md",
    "skills/react-view-transitions/references/css-recipes.md",
    "skills/web-design-guidelines/references/command.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
