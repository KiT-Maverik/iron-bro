import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "duplicate-view-transition-name-mounted-simultaneously",
  "name": "Duplicate View Transition Name Mounted Simultaneously",
  "summary": "Two concurrently mounted React ViewTransition boundaries reuse a shared-element name, making the intended morph ambiguous or invalid.",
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
  "problem": "Named transitions require a unique active participant for a given transition name. A reusable card rendered in a page and a modal can create two mounted boundaries with the same name.",
  "consequences": "The shared-element animation can fail, log errors, or unexpectedly pair the wrong visual element, disrupting continuity during navigation.",
  "detection": "Identify named ViewTransition instances across pages, overlays and reused components, and count simultaneously mounted names during a navigation. Reproduce the relevant route/overlay combination and inspect transition behavior and console output.",
  "recommendations": "Generate names from stable domain IDs and scope or disable the name in duplicate surfaces; place named boundaries at consumers where visibility is known. Verify only intended old/new participants pair across transitions.",
  "exceptions": "The same name appears only on mutually exclusive views across a single transition; this is necessary for a valid shared-element morph.",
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
