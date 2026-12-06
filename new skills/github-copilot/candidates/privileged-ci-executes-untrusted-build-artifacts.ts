import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "privileged-ci-executes-untrusted-build-artifacts",
  "name": "Privileged CI Executes Untrusted Build Artifacts",
  "summary": "A privileged workflow executes artifacts produced by an untrusted pull-request run.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "dependencies"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "github-actions"
  ],
  "agentEnvironments": [],
  "problem": "A workflow_run or promotion job may download caches or archives built from fork-controlled code, then execute them with write credentials or release privileges. A successful producer build does not confer trust.",
  "consequences": "An attacker can change the artifact payload, poison a cache or create archive path traversal that reaches protected files or secrets.",
  "detection": "Trace artifact producers and consumers across triggers. Determine whether an untrusted run can choose or replace the bytes later executed, and whether archive paths are validated. Test inert altered artifacts in a sandbox. Treat purely parsed bounded data differently from executable input.",
  "recommendations": "A trust-preserving boundary may rebuild source from an approved commit in the privileged job or verify a producer artifact's exact provenance and digest without executing untrusted bytes. Secret-free validation, least-privileged release credentials and archive-path checks can reduce exposure; test a harmless substituted artifact.",
  "exceptions": "Non-executable, strictly parsed outputs and independently verified trusted-origin artifacts may cross the boundary safely.",
  "supportingPublications": [
    "awesome-copilot-ci"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/github-actions-hardening/SKILL.md",
    "skills/github-actions-hardening/references/supply-chain.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
