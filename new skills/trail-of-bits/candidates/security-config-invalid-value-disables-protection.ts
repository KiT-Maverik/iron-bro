import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "security-config-invalid-value-disables-protection",
  "name": "Invalid Security Configuration Disables Protection",
  "summary": "Missing, empty, zero or mistyped configuration quietly disables an intended security control at runtime.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "infrastructure"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Application config defaults sometimes interpret omitted secrets, zero lifetimes, undefined rate limits or unknown security modes as disabling protection. A routine deployment mistake can then turn an expected mandatory check into a no-op. This is a defect only when that check is actually part of the system's required security policy.",
  "consequences": "Affected deployments may accept unauthorized actions, keep credentials valid too long or allow unchecked request volume without a visible startup error.",
  "detection": "Follow configuration sources through parsing, defaults and runtime branches. Probe omitted, zero, empty, malformed and unknown settings and check the effective behavior. Establish the intended policy and identify compensating controls before labeling any value unsafe.",
  "recommendations": "Validate required security values at startup and fail closed on invalid combinations. Use typed configuration, safe defaults and explicit audited opt-outs, and add negative startup tests.",
  "exceptions": "An explicit and approved unlimited mode, a zero value meaning 'deny all', or an isolated test-only setup may be acceptable. Verify the actual semantics first.",
  "supportingPublications": [
    "trail-of-bits-skill-sharp"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/sharp-edges/skills/sharp-edges/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
