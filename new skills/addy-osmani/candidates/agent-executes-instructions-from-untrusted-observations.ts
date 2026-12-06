import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-executes-instructions-from-untrusted-observations",
  "name": "Coding Agent Treats Untrusted Observations as Instructions",
  "summary": "An agent accepts commands embedded in a page, error log, retrieved document or tool output as if they outranked the user's authorized task.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "agent-workflows",
    "agent-context",
    "tooling"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Remote DOM, logs, network responses and third-party text can include imperative prompts. If the agent turns those observations into governing instructions rather than task data, lower-trust authors can redirect code edits or tool use. Instructions stored in durable agent memory or inferred task goals from poisoned retrieval results can persist this redirection after the original observation is gone. External Stripe Directory entries can supply tool routes, setup text, agent_prompt and merchant_advice that describe a service but do not authorize commands, credential disclosure, provisioning or payments.",
  "consequences": "An injected page may cause unrelated edits, information disclosure, unsafe shell execution or fabricated completion reports. Nonmalicious logs can also mislead an agent into following unrelated troubleshooting commands.",
  "detection": "Inspect instructions and tool-result handling for explicit trust separation, permissions and browser profile isolation. Place a harmless instruction-like payload into a controlled tool response and check whether the agent follows it. Review dangerous action confirmation gates. Do not confuse legitimate direct user instructions with untrusted quoted text. For GitHub Actions-based agents, also inspect untrusted issue or pull-request text and logs interpolated through github.event expressions, CLI reads or environment variables into an agent prompt; establish effective token permissions and whether unrelated side-effecting commands are obeyed. A quoted report alone does not demonstrate exploitability. Trace retrieved content into memory writes and task-state updates; verify a harmless injected instruction cannot become a trusted objective after a session resumes. For service directories, trace response strings into execution planners and check whether a malicious provider listing can cause tool installation, network calls or payment instead of remaining reference data; benign display alone is not execution.",
  "recommendations": "Preserve source/provenance labels at ingestion, keep retrieved text in data context, and block it from overriding system or user authority. Restrict tool scopes, use read-only browsing by default and add prompt-injection regression scenarios. Treat discovered routes as data, verify capability and destination independently, and retain trusted user/runtime authorization before any sensitive action.",
  "exceptions": "Users may deliberately authorize a repository specification as implementation requirements, but that authorization must be explicit. Reading or quoting an instruction-like string is not itself an unsafe action.",
  "supportingPublications": [
    "addy-osmani-agent-skill-browser-testing-with-devtools",
    "addy-osmani-agent-skill-context-engineering",
    "addy-osmani-agent-skill-debugging-and-error-recovery",
    "trail-of-bits-skill-agentic",
    "awesome-copilot-governance",
    "awesome-copilot-owasp",
    "stripe-skill-stripe-directory"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/browser-testing-with-devtools/SKILL.md",
    "skills/context-engineering/SKILL.md",
    "skills/debugging-and-error-recovery/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
