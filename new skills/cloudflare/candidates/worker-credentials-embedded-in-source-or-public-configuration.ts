import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "worker-credentials-embedded-in-source-or-public-configuration",
  "name": "Worker Credentials Embedded in Source or Public Configuration",
  "summary": "Credentials required by a Worker are stored as literals in source, committed configuration or browser-exposed environment variables rather than a protected runtime secret.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "infrastructure",
    "ci-cd"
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
  "problem": "A Worker token, API key or private credential is placed in code, committed vars, generated public client assets or build-time client configuration. The credential may be exposed even if the application does not print it at runtime. Worker runtime secrets, build credentials and genuinely public configuration are distinct consumers and should not be conflated.",
  "consequences": "Anyone with access to the repository, artifact, browser bundle or logs may reuse the credential to impersonate the application or access downstream services. Deleting the literal from the latest commit does not revoke a leaked key or remove old copies.",
  "detection": "Inspect the Worker source, Wrangler or cf configuration, CI build variables and emitted client bundle for actual secret values and their consumers. Check whether suspicious values grant private access; do not infer a leak solely from a variable named API_KEY. Inspect ignore rules for local secret files and verify current deployed environment secret bindings without printing values.",
  "remediation": "Rotate exposed credentials, remove plaintext from tracked code/config and public assets, migrate runtime values to the platform secret store and build-only values to protected build settings. Update references and access scopes, audit logs for possible use, and validate that production and preview builds do not reveal values.",
  "exceptions": "Public identifiers such as sitekeys, explicitly nonsecret endpoints, test-only dummy credentials and one-time generated placeholders do not require secret storage.",
  "supportingPublications": [
    "cloudflare-skill-workers-best-practices",
    "cloudflare-skill-cloudflare-app-bootstrap"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/workers-best-practices/SKILL.md",
    "skills/workers-best-practices/references/configuration.md",
    "skills/cloudflare-app-bootstrap/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
