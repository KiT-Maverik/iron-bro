import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "sandbox-worker-package-and-image-on-incompatible-lines",
  "name": "Sandbox Worker Package and Container Image on Incompatible SDK Lines",
  "summary": "A Cloudflare Sandbox integration deploys a stable Worker SDK package with an incompatible preview container image, or mixes their API contracts during migration.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "backend",
    "infrastructure",
    "dependencies"
  ],
  "architectureStyles": [
    "serverless"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "cloudflare-workers"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "The stable and @next Sandbox SDK lines have different command/process APIs and require matching container images. Mixing them can compile against one contract while starting a runtime built for another; assuming waits cancel the underlying process is an additional behavior difference but should not be treated as the same defect.",
  "consequences": "Sandbox startup or commands can fail after deployment, or process results can be interpreted using unsupported APIs. A partial migration can leave live workloads without a working execution environment.",
  "detection": "Inspect package lock and manifest, Worker imports/calls, Dockerfile or configured Sandbox image tags, and deployment artifacts. Compare both sides to their documented stable or @next line, then execute a representative start/exec/result flow in an isolated environment. Distinguish intentional adapters between supported versions from accidental mixed deployment.",
  "remediation": "Pin compatible package and container versions on one supported line, update code to that line's documented command APIs, and deploy/test both Worker and image together. Plan a staged migration with rollback where the chosen API line changes, and verify process execution and cleanup.",
  "exceptions": "Separate workloads intentionally running different fully matched SDK/image versions, or supported compatibility layers proven by integration tests, are not inconsistent installations.",
  "supportingPublications": [
    "cloudflare-skill-sandbox-next",
    "cloudflare-skill-sandbox-stable",
    "cloudflare-skill-sandbox-migrate-to-next"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/sandbox-next/SKILL.md",
    "skills/sandbox-stable/SKILL.md",
    "skills/sandbox-migrate-to-next/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
