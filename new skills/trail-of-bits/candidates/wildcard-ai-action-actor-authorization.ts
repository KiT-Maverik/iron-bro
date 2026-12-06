import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "wildcard-ai-action-actor-authorization",
  "name": "Public GitHub Comment Triggers Privileged Automation Without Actor Authorization",
  "summary": "A public issue/PR comment can invoke a privileged GitHub Actions or AI command without verifying the caller's right to use that operation.",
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
    "codex"
  ],
  "problem": "Public repositories accept issue_comment and PR-comment text from users without write access. A slash-command handler may test only comment-body prefixes or configure an AI action with wildcard allowed actors, then dispatch a workflow using elevated tokens, write-capable tools or deploy permissions. External input controlling a command is not itself an authorization policy; the failure requires an untrusted actor to reach an operation intended for maintainers.",
  "consequences": "Unprivileged commenters could initiate releases, modify labels or files, invoke write-capable agents or consume protected CI resources. Accessible secrets and job/token scope determine practical impact.",
  "detection": "Inspect issue_comment, review-comment and AI action trigger conditions, parsed slash commands, collaborator/organization role checks, explicit actor allowlists and the permissions of downstream jobs. Test a nonmember and an authorized maintainer with harmless command variants and confirm only the authorized caller reaches a protected operation. Distinguish deliberate public informational bots.",
  "recommendations": "Authorize the triggering actor through an enforced repository/organization permission policy before running sensitive commands. Consider explicit approvals, narrowly scoped job credentials and inert tests covering external commenters, fork PRs and protected workflow_dispatch paths; avoid relying on the comment text itself for trust.",
  "exceptions": "A deliberately public, resource-bounded, read-only bot may accept comments from anyone. A reliable collaborator permission lookup or approval gate can provide a suitable authorization boundary.",
  "supportingPublications": [
    "trail-of-bits-skill-agentic",
    "getsentry-skill-gha-security-review"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "trailofbits/skills",
  "commit": "149d7b21f4067765b82e67029730b42d228ef4b4",
  "sourcePaths": [
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md",
    "plugins/agentic-actions-auditor/skills/agentic-actions-auditor/references/vector-i-wildcard-allowlists.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
