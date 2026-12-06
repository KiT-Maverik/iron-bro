import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "mcp-credentials-embedded-in-shareable-config",
  "name": "MCP Credentials Embedded in Shareable Configuration",
  "summary": "An MCP configuration includes live tokens or passwords as literal command arguments or environment values.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "mcp",
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [
    "github-copilot"
  ],
  "problem": "Project-level MCP config is often committed, shared or logged. Embedding credentials directly in server definitions exposes them through repository history, diagnostic output or process arguments.",
  "consequences": "Anyone with access to the leaked value may invoke its downstream permissions until it expires or is revoked.",
  "detection": "Inspect shareable configuration and launcher arguments for literal credential values without executing commands. Verify whether a suspected value is a real secret without printing or transmitting it. Exclude examples, public identifiers and placeholders.",
  "remediation": "Revoke and rotate exposed credentials, replace literals with protected runtime secret injection, and apply narrow account scopes. Review history exposure and add secret-scanning checks. Verify startup works with injected values and fails safely without them.",
  "exceptions": "Non-sensitive dummy tokens and runtime secret references are not leaks. Avoid treating every field named password as a live credential.",
  "supportingPublications": [
    "awesome-copilot-mcp"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/mcp-security-audit/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
