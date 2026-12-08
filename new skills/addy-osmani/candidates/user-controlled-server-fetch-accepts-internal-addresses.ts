import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "user-controlled-server-fetch-accepts-internal-addresses",
  "name": "User-Controlled Server Fetch Can Reach Internal Services",
  "summary": "An outbound HTTP request accepts attacker-influenced destinations that can resolve or redirect into private networks or cloud metadata services.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "URL importers, webhook testers and image proxies can turn an external user's URL into a privileged server-side request. A hostname regex alone can miss rebinding, alternate address formats and redirects.",
  "consequences": "Attackers may probe internal systems, read metadata credentials or trigger private endpoints; even blocked response bodies can leak network information via status and timing.",
  "detection": "Trace every user-influenced server fetch. Check scheme/host parsing, resolution of all DNS answers, redirect policy and the actual connected address. Test loopback, RFC1918/link-local targets, metadata services and redirect chains in an isolated environment. Exclude hardcoded trusted provider URLs.",
  "recommendations": "Use host/scheme allowlists, validate resolved connection addresses and each redirect, block internal address ranges by default, and enforce outbound egress restrictions plus timeouts. Verify bypass variants and log denied destinations safely.",
  "exceptions": "Explicitly authorized internal administrative fetchers need a different scope rather than blanket denial. A verified egress sandbox may supply the primary protection.",
  "supportingPublications": [
    "addy-osmani-agent-skill-security-and-hardening"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/security-and-hardening/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
