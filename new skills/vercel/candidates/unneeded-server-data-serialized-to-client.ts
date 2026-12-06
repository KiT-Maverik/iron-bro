import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "unneeded-server-data-serialized-to-client",
  "name": "Unneeded Server Data Serialized to Client",
  "summary": "A Server Component passes an entire object or result set across a client boundary although the client uses only a small subset.",
  "source": "ai",
  "category": "PRF",
  "areas": [
    "frontend",
    "backend"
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
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "The server-to-client props become serialized data in React's transport. Passing oversized domain objects, records or collections transfers more bytes than the UI requires and can expose internal fields in the payload.",
  "consequences": "Page transfer and parsing costs grow, especially for repeated rows or large nested objects. Unnecessary fields may become visible to client-side inspection even if the screen never displays them.",
  "detection": "Inspect props passed into use-client modules; compare actual client field access with serialized response payloads. Measure transferred bytes on an affected route and check whether fields contain sensitive data.",
  "recommendations": "Project records into explicit client view models on the server, passing only fields and nested objects used by the UI. Add payload-size checks and verify the same visible behavior and authorization semantics.",
  "exceptions": "A client legitimately needs the complete object for local editing, offline use, or caching, and the payload is bounded and appropriate to disclose.",
  "supportingPublications": [
    "vercel-agent-skill-react-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/react-best-practices/rules/server-serialization.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
