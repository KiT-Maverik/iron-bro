import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial staging only — not registered for catalog import. */
const candidate = {
    "slug": "fork-pr-jobs-share-persistent-self-hosted-runner",
    "name": "Fork PR Jobs Share a Persistent Self-Hosted Runner",
    "category": "SEC",
    "areas": [
        "ci-cd",
        "infrastructure"
    ],
    "summary": "Untrusted fork code executes on a persistent self-hosted runner that later processes trusted jobs. Host state and network access can survive the untrusted job boundary.",
    "problem": "A persistent runner used for pull_request jobs can be modified by fork-controlled build scripts. Credential files, background processes, machine-level tools and local network reachability may remain available between jobs. A job-level token with read-only scopes does not erase runner persistence or lateral movement risks.",
    "consequences": "A contributor may access prior cached credentials, install a backdoor for a later release job, poison tool caches or reach internal network services exposed to the runner host.",
    "detection": "Read runner labels, runner group policy, event triggers and fork approval settings in .github/workflows and infrastructure configuration. Determine whether fork-authored code can execute on the same durable host as trusted jobs, what workspace cleanup happens and which internal networks/secrets are available. Do not infer shared persistence from a generic label when runners are truly ephemeral and isolated.",
    "remediation": "Run untrusted fork jobs on isolated GitHub-hosted workers or truly disposable self-hosted runners, ideally separate VMs recreated for each job. A container destroyed after a run is not isolation if the persistent host, Docker socket, privileged mounts or internal network remains accessible. Separate trusted and untrusted runner groups, remove sensitive network paths, and verify fork-job assignment and host cleanup in the actual runner infrastructure.",
    "exceptions": "Dedicated ephemeral runners recreated per job with no privileged host or sensitive network exposure may adequately isolate fork workloads. Protected-branch-only jobs are not this specific external-fork risk.",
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
