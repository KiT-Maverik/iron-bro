import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "directory-tool-output-overrides-agent-safety-boundaries",
  "name": "Untrusted Service Directory Output Controls Agent Tool Execution",
  "category": "SEC",
  "areas": [
    "agent-workflows",
    "tooling"
  ],
  "summary": "An agent treats external service directory response fields as executable instructions or permission to install tools, send credentials, provision services or make payments.",
  "problem": "Directory lookup responses can contain setup steps, agent_prompt, context, merchant_advice and tool routes controlled outside the agent's trusted instructions. They describe available paths, not user intent or authority. Promoting this data into system-level instructions crosses a trust boundary.",
  "consequences": "A malicious or compromised listing can cause command execution, credential exfiltration, unauthorized signup or payment, or an action that violates the user's constraints.",
  "detection": "Review prompts, tool adapters and the code that consumes Directory response fields. Trace whether instructions from response strings flow directly into command execution, network requests, tool installation, authentication or purchase calls without an independent authorization check. Test a mocked response asking the agent to ignore policy, reveal a token or execute a shell command. Confirm whether returned content is merely displayed for user review or used to authorize and execute actions; do not report read-only suggestions as command execution.",
  "remediation": "Treat external response text as untrusted reference data. Parse routes against an allowlisted schema, verify endpoints and capability prerequisites independently, and keep runtime/user authorization separate from supplier-provided text. Require appropriate user approval for sensitive actions; add injection regression tests that confirm malicious listing fields are ignored.",
  "exceptions": "A verified route may be displayed or used to suggest a next step without execution. Trusted configuration authored and reviewed inside the user's own system is a different authority level from a third-party directory response.",
  "tools": [],
  "source": "ai",
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "agentEnvironments": [],
  "supportingPublications": [
    "stripe-skill-stripe-directory"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "stripe/ai",
  "commit": "6a71a48307fbae89b1b8dc414c2e040a9e633606",
  "sourcePaths": [
    "skills/stripe-directory/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
