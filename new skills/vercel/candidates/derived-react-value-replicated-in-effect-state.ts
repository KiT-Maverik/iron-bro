import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "derived-react-value-replicated-in-effect-state",
  "name": "Derived React Value Replicated in Effect State",
  "summary": "A value wholly determined by current React inputs is copied into separate state and synchronized later by an effect.",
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
  "problem": "The render first sees old derived state, then the effect updates it, creating another commit. Multiple writers or missing dependencies can allow the copy to drift from its source.",
  "consequences": "Users can briefly see inconsistent totals, validation states or labels; additional renders can be costly in frequently updated forms.",
  "detection": "Trace useState fields updated in useEffect from props/other state and determine whether the value is fully recomputable without async work or history. Reproduce updates and check for stale output and extra commits.",
  "recommendations": "Compute the value during render or memoize an actually expensive pure computation; model intentionally historical values as state instead. Verify behavior on all source updates and check for removed effect loops.",
  "exceptions": "The state represents a user-editable draft, animation, asynchronous result, historical snapshot or other information not derivable from current inputs.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/rerender-derived-state-no-effect.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
