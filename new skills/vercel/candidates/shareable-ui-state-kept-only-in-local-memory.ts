import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "shareable-ui-state-kept-only-in-local-memory",
  "name": "Shareable UI State Kept Only in Local Memory",
  "summary": "Filters, pagination or selected tabs that users need to revisit or share exist only in component state and vanish across reload/back navigation.",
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
  "problem": "The browser URL does not encode meaningful view selection. Copying a link, refreshing, or using back/forward loses the selected dataset or forces users to repeat a multi-step search.",
  "consequences": "Links are not reproducible, browser history becomes confusing, and workflows that compare filtered results lose context.",
  "detection": "Identify meaningful navigation/query state and exercise refresh, share-link open and back/forward on those views. Differentiate shareable filters from transient tooltip, hover or secret state.",
  "recommendations": "Serialize stable, non-sensitive view state into pathname or query params with validation and defaults; update history intentionally and restore state on navigation. Test direct links, invalid params and back/forward.",
  "exceptions": "Ephemeral visual state, sensitive drafts or huge state payloads should not be serialized into URLs; session persistence or explicit share tokens may be more appropriate.",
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
