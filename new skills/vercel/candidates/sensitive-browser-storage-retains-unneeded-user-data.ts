import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "sensitive-browser-storage-retains-unneeded-user-data",
  "name": "Unneeded Sensitive User Data Retained in Browser Storage",
  "summary": "The application persists complete user or API objects in script-accessible browser storage even though only a few non-sensitive preferences are needed.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "frontend"
  ],
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [
    "browser"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Caching a full account response or authentication-adjacent object in localStorage may retain personal fields, internal flags or long-lived secrets that the UI does not need across sessions. Browser storage is available to scripts executing in the origin and can survive logout or user switching unless explicitly cleared. The defect is unnecessary retention and exposure of fields, not merely missing version labels.",
  "consequences": "Old user details may remain accessible on shared devices after logout, and a future script compromise may have a larger set of data to read. Unnecessary cached flags can also become stale and misleading as server authorization changes.",
  "detection": "Inventory stored keys and the write paths that populate them; compare every persisted field to the minimal offline/session requirement. Inspect whether tokens, contact data, tenant identities or server-side authorization fields are stored, and check actual values after logout, account switch and storage migration. Confirm whether the fields are safely available from a protected server session or short-lived fetch instead.",
  "recommendations": "Persist only an explicit allowlisted projection of necessary low-risk preferences; keep privileged identity and authorization decisions server-side and prefer appropriate secure-session mechanisms for credentials. Remove legacy sensitive keys on upgrade/logout and verify no hidden consumer relies on them. Test storage contents after normal use, logout and switching accounts.",
  "exceptions": "A user-authorized offline-first feature may intentionally persist a clearly scoped dataset with documented threat model, device protection and retention controls. Do not treat every benign preference as sensitive.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/client-localstorage-schema.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
