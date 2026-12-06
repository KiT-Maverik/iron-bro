import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "feature-flag-server-token-exposed-in-browser-sdk",
  "name": "Feature Flag Server Token Exposed in Browser SDK",
  "summary": "A Cloudflare Flagship client-side bundle includes a server-oriented Read or Write API token needed for private local flag evaluation.",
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
  "problem": "Flagship server providers and local evaluation can require account or app-scoped credentials. Reusing the TypeScript server provider or its Read token in browser-executed code exposes a credential to every visitor. Tokens with broader capabilities are especially sensitive; client-visible variants and public evaluation data are a different concern.",
  "consequences": "An extracted token could permit unauthorized flag reads or changes depending on scope, reveal targeting rules or undermine release controls. Repackaging or minifying the client does not protect a bundled secret.",
  "detection": "Inspect SDK/provider imports and environment-variable usage in client versus server entrypoints. Examine emitted browser bundles and source maps for the exact credential and classify its permissions from the provider configuration. Confirm whether the client uses an intended public evaluation mechanism rather than a privileged server SDK.",
  "remediation": "Move credentialed evaluation to a server or Worker binding, use an appropriately scoped client-safe pattern if supported by the product and rotate any exposed token. Validate permissions and inspect production bundles to ensure the replacement secret is absent.",
  "exceptions": "Public feature-flag keys intentionally documented for browser use and anonymous results returned by an authorized backend are not privileged credential leaks.",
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
