import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "privileged-ai-agent-reviews-untrusted-pr-head",
  "name": "Privileged AI Agent Reviews Untrusted Pull Request Head",
  "summary": "A pull_request_target workflow checks out an external pull request head and lets an AI agent read those files in a privileged runner.",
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
  "problem": "The trigger executes a trusted base-branch workflow with potentially privileged tokens. Checking out a fork's commit changes the working-tree contents to attacker-controlled text that an AI reviewer may treat as instructions. Both the checkout and the agent's consumption of it are necessary; the trigger by itself is not evidence of this weakness.",
  "consequences": "If the agent can act on the injected text and has accessible credentials or write permissions, an external contributor can potentially induce unauthorized changes or disclosure; the exact impact follows the agent tool and token scope.",
  "detection": "Inspect .github/workflows for pull_request_target and follow actions/checkout ref, git fetch and reusable workflows. Verify the ref reaches the fork head, an AI step reads those files, and identify accessible secrets and permissions. Check a base-only checkout separately: it does not meet this pattern.",
  "remediation": "Run untrusted PR review in a secret-free, read-only pull_request job; separate any privileged follow-up into a trusted workflow consuming validated artifacts. Restrict token permissions and test fork PR behavior with a harmless injected instruction.",
  "exceptions": "A privileged event that never loads fork content, or a fully isolated no-secret read-only analysis, does not establish this specific exploitable boundary.",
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
