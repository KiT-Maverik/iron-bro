import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "app-database-role-granted-unnecessary-privileges",
  "name": "Application Database Role Has Unnecessary Destructive Privileges",
  "summary": "A routine application database credential can modify unrelated resources or perform destructive operations beyond its legitimate workload.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "database",
    "infrastructure",
    "backend"
  ],
  "architectureStyles": [],
  "languages": [
    "sql"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "postgresql"
  ],
  "agentEnvironments": [],
  "problem": "A normal application or reporting connection uses a privileged role or receives broad grants over unrelated schemas, tables or sequences despite requiring only selected reads/writes. Its permissions exceed the blast radius required by the program's legitimate operations.",
  "consequences": "A SQL injection, leaked connection string or application bug can modify or erase data far beyond the affected feature and bypass intended separation of duties.",
  "detection": "Map each production database credential and role to its actual queries; inspect pg_roles, schema USAGE, table/sequence/function privileges and role memberships. Test minimum legitimate read/write behavior and verify whether a privileged operation is deliberately isolated behind a trusted service.",
  "exceptions": "Migration runners and tightly isolated administrative jobs may legitimately use elevated roles. Supabase service_role or bypassrls usage is sometimes needed on secure backends but must have its own authorization boundary; avoid indiscriminate revokes that break platform-managed objects.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Create role-specific least-privilege grants, separate read-only and write capabilities when useful, and revoke unnecessary inherited/public privileges after checking migrations and maintenance tooling. Test the complete app and forbidden operations with the restricted role; retain a separate administrator credential for migrations."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/security-privileges.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
