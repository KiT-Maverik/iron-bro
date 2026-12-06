import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "browser-storage-unavailability-crashes-ui",
  "name": "Unhandled Browser Storage Failures Break Essential UI",
  "summary": "Essential client behavior assumes localStorage or sessionStorage reads and writes cannot throw, so disabled storage, quota limits or restricted contexts abort initialization or user actions.",
  "source": "ai",
  "category": "RLB",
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
  "problem": "Access to Web Storage is not a guaranteed success: browser policies, private environments, sandboxed documents and exhausted quotas can reject reads or writes. An unguarded read on application startup, or a write during settings changes, can throw before the normal fallback path runs. The defect is unavailable storage without recovery, not a malformed payload that needs schema validation.",
  "consequences": "The app can fail to initialize, settings can appear saved when they were not, or a UI action can terminate early for users with blocked or exhausted storage. Repeated retries may compound failed work.",
  "detection": "Find storage access points in bootstrap, hooks and mutation handlers, including property access to window.localStorage and getItem/setItem/removeItem. In a test browser, mock access to throw SecurityError and writes to throw QuotaExceededError; exercise initial load, update and subsequent reload. Check whether failure is caught at a useful boundary, whether the interface still functions with in-memory defaults, and whether the user is told when persistence is unavailable.",
  "recommendations": "Route storage through a narrowly scoped adapter with guarded access, defaults for optional preferences and an explicit success/failure result for writes. Degrade to session memory when acceptable; notify the user if an essential draft cannot be persisted. Verify normal persistence, disabled storage, full quota and cleanup behavior without broadly swallowing unrelated exceptions.",
  "exceptions": "The feature intentionally requires durable local storage and handles unavailability as an explicit, accessible blocking state; a trivial nonessential best-effort preference may safely default.",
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
