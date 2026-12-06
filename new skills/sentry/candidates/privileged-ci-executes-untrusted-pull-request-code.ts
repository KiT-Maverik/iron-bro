import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "privileged-ci-executes-untrusted-pull-request-code",
    "name": "Privileged CI Executes Untrusted Pull Request Code",
    "category": "SEC",
    "areas": [
        "ci-cd"
    ],
    "summary": "A privileged GitHub Actions job checks out or runs code controlled by a fork PR. The checkout-to-execution boundary can expose repository credentials or allow unauthorized repository writes.",
    "problem": "A pull_request_target or similarly privileged workflow inherits trusted context, but installs dependencies, runs tests, invokes local actions, or executes scripts from an untrusted PR checkout. Package lifecycle scripts and build helpers can execute attacker-supplied code even when the workflow command itself looks benign. The dangerous combination is untrusted execution plus a credential, write token, signing or deployment capability; pull_request_target alone is not proof.",
    "consequences": "A fork contributor may use the inherited token or secrets to modify repository contents, publish artifacts, access protected resources, or exfiltrate credentials. The blast radius follows the actual job permissions and secrets.",
    "detection": "Inspect .github/workflows YAML triggers, job permissions, secrets, checkout ref, dependency installation, local actions and later run steps. Trace whether an external fork author can control each executed file at that trigger. Check inherited repository token defaults and whether sensitive steps truly run in the same trust context. If only base-branch code or metadata is processed, do not flag.",
    "remediation": "Run untrusted PR builds under pull_request with read-only credentials and no secrets, and keep privileged signing, publishing, or commenting jobs on trusted code. If workflows exchange results, treat artifacts as untrusted input and validate them before use. Add a fork-PR test demonstrating the privileged job never executes fork-controlled scripts and verify permissions are minimal.",
    "exceptions": "A metadata-only pull_request_target job that never runs untrusted code is not this issue. A workflow exclusively triggered by trusted protected branches may be safe; validate branch protections and callers rather than inferring trust from the event name.",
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
        "skills/gha-security-review/references/pwn-request.md",
        "skills/gha-security-review/references/permissions-and-secrets.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
