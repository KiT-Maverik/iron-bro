import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "public-pr-comment-can-trigger-privileged-ci-command",
    "name": "Public PR Comment Can Trigger a Privileged CI Command",
    "category": "SEC",
    "areas": [
        "ci-cd"
    ],
    "summary": "A GitHub Actions issue_comment handler performs a privileged operation based on a command-looking comment without checking whether the commenter is authorized.",
    "problem": "Public repositories allow outside contributors to post issue or PR comments. If a workflow checks only startsWith(comment.body, '/deploy') or similar without enforcing an actor allowlist, membership policy or approval, an untrusted actor can trigger an operation intended for maintainers. Comment parsing is a separate authorization boundary from shell argument injection.",
    "consequences": "Depending on the job, unauthenticated commenters could initiate deployments, mutate releases or labels, run tools on branch content, or spend privileged CI capacity. Any secrets and write scopes enlarge the risk.",
    "detection": "Inspect issue_comment and issue/PR review workflows, event filters, if conditions and downstream reusable workflows. Identify each available slash command, actor validation, organization membership/role check, approval gate, token permissions and event routing to a real PR. Confirm a non-member can reach a sensitive step; do not equate an informational bot reply with a privileged command.",
    "remediation": "Authorize the caller before parsing/executing commands using a trusted permission check appropriate to the repository, gate sensitive operations with approvals, and minimize token scopes. Test with an untrusted commenter and an authorized maintainer, verifying only the latter reaches the privileged job.",
    "exceptions": "Read-only responses on public comments without protected resources may be intentionally public. A genuinely enforced collaborator permission check or approval step can be an adequate compensating control.",
    "tools": [
        "github-actions"
    ],
    "source": "ai",
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "agentEnvironments": [],
    "supportingPublications": [
        "getsentry-skill-gha-security-review"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
    "repository": "getsentry/skills",
    "commit": "a582c51ee29d0f35e6ac321340796f77d43da733",
    "sourcePaths": [
        "skills/gha-security-review/SKILL.md",
        "skills/gha-security-review/references/comment-triggered-commands.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
