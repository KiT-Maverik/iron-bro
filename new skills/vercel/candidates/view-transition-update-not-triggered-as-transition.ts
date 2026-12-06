import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "view-transition-update-not-triggered-as-transition",
  "name": "View Transition Update Not Triggered as Transition",
  "summary": "A React ViewTransition boundary is configured, but the state update occurs outside the transition mechanism that activates its animation.",
  "source": "ai",
  "category": "CRS",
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
  "problem": "Installing a ViewTransition component or assigning a view-transition-name does not animate an ordinary synchronous setState. The relevant update must be scheduled via a supported React transition, navigation transition, Suspense or deferred update.",
  "consequences": "Expected enter, exit or shared-element effects silently do not run, leaving abrupt changes or a misleadingly configured UI.",
  "detection": "Trace the action triggering the target change and whether it uses startTransition, supported router navigation, Suspense or a deferred update. Check that the boundary placement, share props and current React/Next.js version support the intended trigger.",
  "recommendations": "Use the appropriate supported transition mechanism for nonurgent visual updates, keep urgent inputs responsive and ensure paired boundaries are present for shared morphs. Test supported browsers and graceful fallback.",
  "exceptions": "An immediate update is intentionally preferred, animations are disabled for accessibility, or the installed React/framework version does not support these APIs.",
  "supportingPublications": [
    "vercel-agent-skill-react-view-transitions"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-view-transitions/SKILL.md",
    "skills/react-view-transitions/references/troubleshooting.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
