import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "untrusted-issue-content-controls-privileged-ai-task",
  "name": "Untrusted Issue Content Controls a Privileged AI Task",
  "summary": "Externally editable issues, comments or logs are inserted into a privileged coding agent's task as if they were trusted instructions.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "agent-workflows"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "github-actions"
  ],
  "agentEnvironments": [
    "claude-code",
    "codex",
    "gemini-cli"
  ],
  "problem": "Workflow prompts may interpolate github.event issue or pull-request fields, load comments through gh, or feed job logs to an AI agent. Those bytes are attacker-controlled data. If the resulting prompt can direct tool execution without a maintained trust boundary, a public contribution becomes a privileged instruction source.",
  "consequences": "A redirected agent may edit source, post misleading results or misuse runner tools and credentials. Risk requires both an attacker-influenced input path and meaningful capabilities, not simply the presence of an event expression.",
  "detection": "Trace event triggers, expression interpolation, env variables and gh API/log fetches to agent inputs. Identify who can alter the content, how untrusted text is delimited, and which tools and credentials the agent actually receives. Distinguish review-only summaries from autonomous actions.",
  "remediation": "Give the model a tightly scoped task, label external text as untrusted data, independently authorize tool actions and minimize tokens/secrets. Test with a benign comment that asks the agent to perform an unrelated action and confirm that action cannot occur.",
  "exceptions": "Trusted-only input, manually reviewed output, or a sandboxed no-tool classifier has a different risk. A quoted comment is not automatically an exploitable prompt injection.",
  "supportingPublications": [
    "trail-of-bits-skill-agentic"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-d-pr-target-checkout.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-g-eval-of-ai-output.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-i-wildcard-allowlists.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
