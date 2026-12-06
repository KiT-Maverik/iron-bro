import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "feature-flag-server-token-exposed-in-browser-sdk",
  "name": "Privileged Flagship API Token Exposed in a Browser Bundle",
  "summary": "Browser-executed code includes a Cloudflare Flagship API token used by a credentialed SDK provider, making a nonpublic credential retrievable by site visitors.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "frontend",
    "backend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Cloudflare Flagship uses distinct credential paths: a Worker binding can supply the server-side TypeScript provider without embedding an API token, whereas an SDK/provider configured with an API token can expose that token if included in a browser bundle. A token in client JavaScript is not private, even when delivered through an environment variable or minified code. Whether this is a security finding depends on the token's actual privileges and intended public use, not merely the presence of a feature-flag SDK.",
  "consequences": "A visitor who extracts the token may call Flagship APIs with its effective Evaluate, Read, or Write permissions, allowing unauthorized flag evaluation, exposure of sensitive targeting configuration, or rule changes if the scope allows them. The exact impact depends on the token's granted roles and resource scope.",
  "detection": "Locate Flagship SDK/provider initialization and credential references in application source, build configuration, and browser/server entrypoints. Inspect the actual built JavaScript, network requests, and source maps for token material; identify whether it is a secret or explicitly public credential and check its effective permissions without displaying it. Confirm whether code intended for the Worker server bundle is mistakenly imported by the browser. Do not report a privileged leak based only on provider names.",
  "remediation": "Move privileged evaluation and the API token behind the existing backend or use the Flagship binding with the TypeScript server provider inside a Worker. Return only authorized flag results to clients; if a documented public client mechanism exists, use credentials whose exposure is explicitly permitted. Revoke and rotate any leaked privileged token, reduce its scope, and verify production browser artifacts and network calls no longer expose it.",
  "exceptions": "Public, noncredential identifiers, deliberately public flag results and evaluation performed entirely inside a trusted backend are not secret exposures. A token expressly documented and scoped for public client disclosure requires its own threat-model review before reporting.",
  "supportingPublications": [
    "cloudflare-skill-flagship"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/flagship/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
