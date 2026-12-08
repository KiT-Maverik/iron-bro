import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "worker-credentials-embedded-in-source-or-public-configuration",
  "name": "Privileged Worker Credentials Exposed in Public Source or Client Bundles",
  "summary": "A nonpublic Worker/service credential, including a privileged Flagship SDK API token, appears in committed source, public configuration or downloadable browser JavaScript.",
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
  "problem": "Worker credentials placed in committed code, public Wrangler variables or frontend assets can be retrieved from repository history or browser bundles. In particular, a Flagship SDK provider that accepts a server-authorized API token must not be bundled into client JavaScript; a Worker binding or trusted server provider can keep it private. Exposure becomes a defect when the token actually grants restricted access, not merely when a public feature-flag SDK is present.",
  "consequences": "Anyone retrieving the token may exercise its effective Evaluate, Read or Write permissions against Flagship or other downstream services, inspect protected targeting details or alter rules if authorization permits. Removing current source literals does not invalidate previously leaked credentials.",
  "detection": "Inspect Worker source, Wrangler configuration, Flagship SDK provider imports/initialization, frontend/server entrypoints, generated browser bundles and network requests for actual secret material. Determine the token's effective permissions and whether it is intended for public use without displaying live values. Verify secret bindings and CI/runtime configuration independently; do not report leakage based only on a variable or provider name.",
  "exceptions": "Public site keys, intentionally disclosed low-privilege identifiers, explicit public-client credentials and inert test fixtures do not meet the private-secret exposure hypothesis; validate permissions before reporting.",
  "supportingPublications": [
    "cloudflare-skill-workers-best-practices",
    "cloudflare-skill-cloudflare-app-bootstrap",
    "cloudflare-skill-flagship"
  ],
  "reporter": null,
  "recommendations": "Consider private Worker/runtime secret bindings and server-side evaluation, limiting browser clients to authorized flag results. Review any permitted public-client credentials against their true scope. When a privileged token was exposed, rotate/revoke it, remove literals from public artifacts, and test that built client bundles no longer contain it."
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/workers-best-practices/SKILL.md",
    "skills/workers-best-practices/references/configuration.md",
    "skills/cloudflare-app-bootstrap/SKILL.md",
    "skills/flagship/SKILL.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
