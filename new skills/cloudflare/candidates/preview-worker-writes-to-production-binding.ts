import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "preview-worker-writes-to-production-binding",
  "name": "Preview Worker Writes to Production Binding",
  "summary": "A nonproduction Worker Preview or local development run is configured to write through a production storage or service binding without a deliberate isolation policy.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "infrastructure",
    "ci-cd",
    "backend"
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
  "problem": "A Preview URL, local simulator or staging deployment does not automatically imply that its KV, D1, R2, Durable Object or other bindings are isolated. A binding configured remote or shared can reach live resources while test code creates, updates or deletes data. The defect is an unintended trust/environment boundary, not every use of remote bindings.",
  "consequences": "Test traffic or preview code may change production records, invoke customer notifications or expose live information to less-trusted preview visitors. The issue can persist even when the Worker code itself is deployed to an isolated hostname.",
  "detection": "Inspect Preview and environment-specific configuration, the selected CLI version and each binding's effective identifier, remote flag and routing. Trace write-capable code paths reachable from preview/local routes. In a safe setup, verify binding targets against the production resource inventory without running destructive writes against live data.",
  "remediation": "Provision isolated preview resources or read-only stubs for tests, restrict preview credentials and access, and require explicit approval for any intentionally shared production binding. Check the deployed binding inventory after configuration changes and exercise writes only against a sacrificial dataset.",
  "exceptions": "Intentional read-only production observation and approved shared staging resources with clear scope and compensating controls need not be reported as unintended production writes.",
  "supportingPublications": [
    "cloudflare-skill-wrangler",
    "cloudflare-skill-cloudflare-app-bootstrap",
    "cloudflare-skill-workers-development"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/wrangler/SKILL.md",
    "skills/cloudflare-app-bootstrap/SKILL.md",
    "skills/workers-development/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
