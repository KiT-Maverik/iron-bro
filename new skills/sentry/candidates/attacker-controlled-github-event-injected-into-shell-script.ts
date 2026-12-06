import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "attacker-controlled-github-event-injected-into-shell-script",
    "name": "Attacker-Controlled GitHub Event Data Injected into Shell Script",
    "category": "SEC",
    "areas": [
        "ci-cd"
    ],
    "summary": "A workflow interpolates an external contributor's PR title, comment, branch name or filename into an inline shell script. GitHub expression expansion can turn that data into executable shell syntax.",
    "problem": "The workflow runner substitutes an expression into run script source before the shell parses it. On events accessible to unauthenticated contributors, metacharacters and command substitutions embedded in metadata can change shell behavior. The exposure depends on the actual event, event-field provenance, shell and permissions; not every expression or interpolated number is dangerous.",
    "consequences": "An attacker may execute unintended commands in CI, read workspace files or environment variables, or steal a token if the job makes one available. On unprivileged ephemeral workers the impact may be limited but is still determined by accessible resources.",
    "detection": "Review run blocks in .github/workflows for expressions reading github.event.pull_request.*, github.event.comment.*, github.head_ref and changed-file outputs. Identify whether an external actor controls each value, then follow substitution into the selected shell. Demonstrate with a harmless quoted metacharacter or command-substitution test in a disposable context; do not run exfiltration payloads. Exclude uses/with/if contexts that do not construct shell source.",
    "remediation": "Pass untrusted expression values as step environment variables, reference them using properly quoted shell variable expansions, and avoid eval or indirect shell interpretation. Prefer action inputs for structured metadata and validate any generated command arguments. Add regression coverage for titles/branches containing shell metacharacters.",
    "exceptions": "Expressions containing constrained numeric IDs or server-controlled values are not findings by themselves. Push-only workflows on protected branches and manually dispatched workflows may lack an external attacker path; verify access controls first.",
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
        "skills/gha-security-review/references/expression-injection.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
