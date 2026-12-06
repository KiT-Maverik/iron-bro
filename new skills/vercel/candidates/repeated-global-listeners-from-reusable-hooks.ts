import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "repeated-global-listeners-from-reusable-hooks",
  "name": "Repeated Global Listeners From Reusable Hooks",
  "summary": "A hook instantiated across many components independently attaches identical window or document event listeners, duplicating work for each global event.",
  "source": "ai",
  "category": "PRF",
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
  "problem": "Reusable shortcut, visibility or resize subscriptions may install a global listener per mounted consumer. A single event invokes all wrappers even when they could share one dispatcher; stale cleanups can compound the effect.",
  "consequences": "High-frequency global events can cause avoidable CPU work and duplicate side effects such as repeated keyboard commands. Incorrect shared dispatchers may also deliver stale callbacks.",
  "detection": "Count listener registrations for the same event target/type across mounted consumers, inspect cleanup and callback identities, and profile event frequency under a representative screen. Flag measurable redundant dispatch, not simply multiple listeners with separate responsibilities.",
  "recommendations": "Introduce one well-scoped listener per event source with subscriber registration and cleanup, using a shared hook or subscription primitive. Verify each subscriber receives exactly its intended events and unmount leaves no leaks.",
  "exceptions": "A handful of cheap, independently scoped listeners are harmless or necessary for differing capture/passive behavior, isolation, or ownership.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/client-event-listeners.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
