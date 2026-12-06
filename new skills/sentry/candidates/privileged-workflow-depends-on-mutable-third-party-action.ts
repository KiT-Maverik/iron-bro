import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "privileged-workflow-depends-on-mutable-third-party-action",
    "name": "Privileged Workflow Depends on a Mutable Third-Party Action",
    "category": "SEC",
    "areas": [
        "ci-cd",
        "dependencies"
    ],
    "summary": "A release, signing or other privileged CI job loads an external GitHub Action through a mutable tag or branch instead of a verified immutable revision.",
    "problem": "A reference such as third-party/action@v1 can resolve to different code later. If the action owner or distribution mechanism is compromised, privileged jobs may execute a changed implementation without a review of the calling repository. Classify first-party, local and third-party actions relative to the actual organization before judging risk.",
    "consequences": "A compromised action or its mutable runtime installer can read job secrets, assume OIDC roles, alter release output or publish malicious packages; a read-only no-secret lint job has materially less exposure.",
    "detection": "Inspect uses: directives in .github/workflows, nested reusable actions and downloads performed by the actions themselves. Resolve provenance, whether the ref is a full commit SHA, and whether the job has secrets, write scopes, OIDC or release authority. Exclude official first-party and vendored actions from third-party tag findings unless a separate trust crossing is demonstrated.",
    "remediation": "Pin security-sensitive third-party actions to reviewed full commit SHAs, use dependency update tooling to refresh pins deliberately, and audit installers that fetch mutable remote code at runtime. Retest the release workflow with the pinned revision and reduced scopes.",
    "exceptions": "A mutable reference in an unprivileged read-only job with no meaningful sensitive surface may not warrant a security finding. Pinning the action does not guarantee that all its transitive runtime downloads are immutable.",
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
        "skills/gha-security-review/references/supply-chain.md"
    ],
    "status": "awaiting-editorial-review"
} as const;

export default candidate;
