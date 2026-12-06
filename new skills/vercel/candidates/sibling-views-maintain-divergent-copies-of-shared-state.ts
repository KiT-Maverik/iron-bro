import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "sibling-views-maintain-divergent-copies-of-shared-state",
  "name": "Sibling Views Maintain Divergent Copies of Shared State",
  "summary": "Multiple UI siblings independently hold or synchronize the same logical state, producing contradictory previews, actions, or validation status.",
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
    "react"
  ],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "State is trapped inside a nested control while a sibling preview or external submit button needs it. Callbacks and effects mirror the value into a second owner; event timing and missed updates can make those copies diverge.",
  "consequences": "The submitted payload may differ from what the preview shows, and form actions can use stale values. Synchronization effects add incidental complexity.",
  "detection": "Trace each owner of the same domain value across a dialog or composed panel, checking how siblings receive updates and whether they can act on different versions. Reproduce quick edits followed by external submit.",
  "recommendations": "Move the single source of truth to the nearest appropriate common owner or narrowly scoped context/provider, exposing stable read/update actions to siblings. Remove duplicate synchronization and assert preview/submission consistency.",
  "exceptions": "Two fields intentionally represent separate drafts or snapshots; simple props from an existing common owner may be preferable to introducing context.",
  "supportingPublications": [
    "vercel-agent-skill-composition-patterns"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/composition-patterns/rules/state-lift-state.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
