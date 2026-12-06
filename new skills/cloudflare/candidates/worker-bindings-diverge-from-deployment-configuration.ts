import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "worker-bindings-diverge-from-deployment-configuration",
  "name": "Worker Bindings Diverge from Deployment Configuration",
  "summary": "Worker code uses binding names or types that do not match the selected deployment environment's actual resource configuration.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "backend",
    "infrastructure"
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
  "problem": "A Worker references env.MY_RESOURCE without a matching configured binding, uses a mismatched class/export name, or relies on a hand-written Env type that no longer reflects Wrangler or Cloudflare configuration. Environment-specific bindings may differ between development, previews, staging and production; a passing local typecheck with stale declarations does not prove production binding availability.",
  "consequences": "Deployments can fail or handlers can throw on undefined bindings, and an unintended resource identifier can point at incorrect data. Blindly creating replacement resources to satisfy missing bindings may orphan data or send writes to the wrong environment.",
  "detection": "Enumerate env and this.env references in module handlers and platform classes. Compare exact case-sensitive names and class exports to the configuration generated for each target environment, including overrides and binding resource identifiers. Check generated type freshness, compile with the intended target, and exercise a representative binding operation in the appropriate local or isolated environment.",
  "remediation": "Correct binding declarations and names at the authoritative configuration source, regenerate environment types with the project's CLI/version, and verify existing resource identifiers rather than auto-provisioning replacements. Test each affected environment's deployment configuration and a real binding call.",
  "exceptions": "Dynamically optional bindings that are intentionally guarded and documented, mock-only test resources and unused but harmless configured bindings are not by themselves defects.",
  "supportingPublications": [
    "cloudflare-skill-workers-best-practices",
    "cloudflare-skill-wrangler"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/workers-best-practices/SKILL.md",
    "skills/workers-best-practices/references/configuration.md",
    "skills/wrangler/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
