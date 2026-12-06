import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "ci-secret-file-included-in-uploaded-artifacts",
    "name": "CI Secret File Included in Uploaded Artifacts",
    "category": "SEC",
    "areas": [
        "ci-cd"
    ],
    "summary": "A workflow materializes a deployment key or token into a file and later uploads that file through a broad artifact path.",
    "problem": "Temporary credential files created for signing or deployment can be swept into build artifacts by upload-artifact with path: . or by packaging an entire workspace. Artifact retention and download permissions can be broader than the job's ephemeral environment. GitHub's masking of raw secret strings in logs does not protect files already uploaded.",
    "consequences": "Anyone able to access the artifact can potentially reuse credential material after the workflow completes, possibly allowing repository, registry or production access until the credential is revoked.",
    "detection": "Follow secrets.* expressions and credential-creating commands to file paths, then inspect all later artifact uploads, archives, caches and cleanup. Expand include/exclude patterns and symlink behavior as used in the workflow. Verify whether the secret file is actually included, who can download it and whether it contains reusable material; do not report based on broad upload paths alone.",
    "remediation": "Keep secrets outside artifact directories, use explicit artifact allowlists, delete ephemeral key files before any archive step, restrict artifact access/retention and rotate any already exposed secrets. Add an artifact-content test using a sentinel secret to ensure no credential material is included.",
    "exceptions": "Artifacts containing public test keys or intentionally distributed non-sensitive certificates are not credentials exposure. A sensitive file that is provably excluded from uploads by path rules or step order is not a finding.",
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
        "skills/gha-security-review/references/permissions-and-secrets.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
