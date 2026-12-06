import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Unregistered editorial candidate; integration review decides publication. */
const candidate = {
  "slug": "deployment-token-exposed-in-command-arguments",
  "name": "Deployment Token Exposed in Command Arguments",
  "summary": "A deployment API token is placed directly in CLI arguments or logged shell commands where process listings, traces or transcripts can expose it.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "tooling",
    "ci-cd"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Secrets passed through a --token flag or echoed shell line can be recorded in CI job output, debugging traces or process command lines. That widens the token's exposure beyond intended secret storage.",
  "consequences": "Someone with access to logs or local process listings may replay the credential to operate on deployment resources until it expires or is revoked.",
  "detection": "Review deployment scripts, CI configurations, command wrappers and sanitized logs for literal token flags, echoed secret values and expanded command traces. Verify the CLI's supported environment-based credential mechanism.",
  "recommendations": "Use protected CI secret injection and environment-based CLI authentication without printing credentials; disable tracing around sensitive steps, rotate any exposed token and inspect retention/access to old logs. Test deployments with redacted output.",
  "exceptions": "No token is actually transmitted or logged (e.g. placeholder documentation), or the secret is supplied via a provider-supported channel that cannot expose it in observable command arguments.",
  "supportingPublications": [
    "vercel-agent-skill-vercel-cli-with-tokens"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "vercel-labs/agent-skills",
  "commit": "5a37a6329fbad3666c3207392a6a7c0110e92efb",
  "sourcePaths": [
    "skills/vercel-cli-with-tokens/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
