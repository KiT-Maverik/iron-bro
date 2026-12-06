import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "untrusted-ci-artifact-fed-into-privileged-release",
    "name": "Untrusted CI Artifact Fed into a Privileged Release",
    "category": "SEC",
    "areas": [
        "ci-cd"
    ],
    "summary": "A trusted deployment or release workflow downloads and executes or publishes an artifact produced by a less-trusted PR workflow without validating its origin or contents.",
    "problem": "Separating PR testing from a release job is insufficient if the privileged job treats the PR's uploaded artifact, cache entry or generated script as trusted code. workflow_run and download-artifact can cross the execution boundary; provenance, run ID, ref and immutable digest need to be traced rather than inferred from artifact names.",
    "consequences": "A contributor who controls the lower-trust build may inject executable content into a later privileged job, or replace a distributable with malicious code. Risk depends on the trusted job's secret access and whether the artifact is executed or merely stored.",
    "detection": "Trace upload/download artifact and cache steps across workflows, including triggering events, run_id references, refs, branch trust policies and how retrieved files are consumed. Determine whether a fork can actually create an artifact accepted by a protected job. Examine whether integrity checks bind the artifact to an approved trusted commit. Do not report when an artifact never crosses trust boundaries.",
    "remediation": "Build or sign release artifacts from protected commits inside trusted jobs, restrict accepted workflow runs to approved refs and successful statuses, and validate artifact provenance before execution or publication. Where a digest or signature is used, obtain the expected value from a trusted build/attestation, not from the same untrusted artifact or uploader. Never execute PR-supplied scripts under privileged credentials. Test the pipeline with an untrusted PR artifact and verify it is rejected.",
    "exceptions": "Downloading a PR artifact solely for unprivileged scanning or display is not an equivalent release injection. Properly verified, non-executable artifacts may be acceptable when consumers constrain their interpretation.",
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
        "skills/gha-security-review/references/runner-infrastructure.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
