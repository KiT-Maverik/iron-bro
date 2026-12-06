import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "missing-empty-and-error-state-feedback",
  "name": "Blank UI Conceals Empty or Failed Data States",
  "summary": "A data-driven screen shows an unexplained blank area for empty or failed requests, preventing users from understanding or recovering from the condition.",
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
  "problem": "Rendering nothing for both an empty successful response and a failed fetch conflates meaningful UI states. The defect is missing outcome information, not a preference for a spinner or a particular skeleton style.",
  "consequences": "Users may believe data was deleted, reload repeatedly or abandon a task; support staff cannot tell whether the page showed no content or suffered a network error.",
  "detection": "Inspect request/loader states and simulate delayed response, valid zero results, HTTP 5xx, timeout and success. Observe visible and accessible messaging, retry controls and preserved data. Exclude widgets where 'nothing' is a clearly communicated valid outcome.",
  "recommendations": "Represent loading, empty-success, failed and populated states explicitly. Provide context-specific no-data guidance and an accessible recovery action for failures; preserve previous results where safe. Test every state transition including repeated retries.",
  "exceptions": "Some compact components intentionally suppress display when their content is optional, provided the surrounding experience explains it. Avoid disruptive transient error banners for invisible background refreshes.",
  "supportingPublications": [
    "addy-osmani-agent-skill-frontend-ui-engineering"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/frontend-ui-engineering/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
