import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "preview-worker-writes-to-production-binding",
  "name": "Preview Deployment Reaches a Writable Production Resource",
  "summary": "Preview or development deployments access writable production storage or services despite an intended production isolation boundary.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "infrastructure",
    "ci-cd",
    "backend",
    "database"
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
  "tools": [
    "prisma",
    "vercel"
  ],
  "agentEnvironments": [],
  "problem": "A Preview URL, local simulator or staging deployment does not automatically imply that its KV, D1, R2, Durable Object or other bindings are isolated. A binding configured remote or shared can reach live resources while test code creates, updates or deletes data. The defect is an unintended trust/environment boundary, not every use of remote bindings. Prisma Postgres attached through Vercel Marketplace can similarly share a writable database between preview and production even when the deployed applications have different URLs.",
  "consequences": "Test traffic or preview code may change production records, invoke customer notifications or expose live information to less-trusted preview visitors. The issue can persist even when the Worker code itself is deployed to an isolated hostname. Shared credentials may expose customer records to lower-trust previews even when no write has yet been observed.",
  "detection": "Inspect Preview and environment-specific configuration, the selected CLI version and each binding's effective identifier, remote flag and routing. Trace write-capable code paths reachable from preview/local routes. In a safe setup, verify binding targets against the production resource inventory without running destructive writes against live data. Compare redacted Prisma Postgres connection identities, Marketplace resource scopes, environment-variable injection and preview write permissions; identify any sensitive production data reachable through less-reviewed preview code.",
  "exceptions": "Intentional read-only production observation and approved shared staging resources with clear scope and compensating controls need not be reported as unintended production writes. Documented read-only access to an explicitly shared production dataset with adequate access controls is not necessarily unsafe.",
  "supportingPublications": [
    "cloudflare-skill-wrangler",
    "cloudflare-skill-cloudflare-app-bootstrap",
    "cloudflare-skill-workers-development",
    "prisma-skill-prisma-postgres-setup"
  ],
  "reporter": null,
  "recommendations": "Provision isolated preview resources or read-only stubs for tests, restrict preview credentials and access, and require explicit approval for any intentionally shared production binding. Check the deployed binding inventory after configuration changes and exercise writes only against a sacrificial dataset."
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/wrangler/SKILL.md",
    "skills/cloudflare-app-bootstrap/SKILL.md",
    "skills/workers-development/SKILL.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
