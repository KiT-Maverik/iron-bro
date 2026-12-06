import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "prisma-client-created-per-request",
  "name": "Prisma Client Instantiated for Every Request",
  "summary": "A long-lived application creates a new Prisma Client and database adapter for each request rather than reusing appropriately scoped instances.",
  "category": "PRF",
  "areas": [
    "backend",
    "database"
  ],
  "problem": "Prisma Client construction and the associated driver adapter may own connection pools and listeners. Repeated construction in handlers, resolvers or hot-reloaded modules without proper lifecycle management multiplies instances and resources instead of sharing a process-level client.",
  "consequences": "The server can accumulate open connections and memory, exhaust database connection limits or slow down under concurrency. The severity depends on pooling and whether each instance is correctly disconnected.",
  "detection": "Search for new PrismaClient, adapter initialization and $disconnect in API handlers, middleware, dependency providers and development reload paths. Count instances and open connections during repeated requests and code reloads. Verify whether a framework-managed pool intentionally scopes and disposes clients per request before calling it a defect.",
  "remediation": "For a long-lived Node process, centralize a reusable Prisma Client/adapter per intended datasource, with development hot-reload reuse and clear shutdown ownership. For short-lived runtimes, use a supported pooling/proxy strategy and explicit lifecycle behavior. Run concurrent request tests to verify stable connection and instance counts.",
  "exceptions": "Serverless isolated invocations or deliberately isolated tenants may require different lifecycles. A scoped instance that is reliably disposed and stays within connection limits is not automatically problematic.",
  "source": "ai",
  "architectureStyles": [],
  "languages": [
    "typescript",
    "javascript"
  ],
  "frameworks": [],
  "runtimes": [
    "nodejs"
  ],
  "ecosystems": [],
  "tools": [
    "prisma"
  ],
  "agentEnvironments": [],
  "supportingPublications": [
    "prisma-skill-prisma-client-api"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "prisma/skills",
  "commit": "8bc720f16102b3acce16e789c027f19b26492e87",
  "sourcePaths": [
    "prisma-client-api/SKILL.md",
    "prisma-client-api/references/constructor.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
