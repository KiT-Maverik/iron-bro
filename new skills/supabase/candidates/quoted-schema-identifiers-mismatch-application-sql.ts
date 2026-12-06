import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "quoted-schema-identifiers-mismatch-application-sql",
  "name": "Quoted Mixed-Case PostgreSQL Identifiers Break Unquoted Application SQL",
  "summary": "Application queries use unquoted names for case-sensitive PostgreSQL identifiers, producing missing-table or missing-column failures.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "database",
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
  "problem": "A schema uses case-sensitive quoted identifiers but application SQL, migrations or reporting tools generate unquoted or differently cased identifiers. PostgreSQL lowercases unquoted names, so the generated reference resolves to another identifier or fails.",
  "consequences": "Deployments or runtime queries fail with missing-table/column errors, and integrations become brittle when different tools apply different quoting conventions.",
  "detection": "Inspect CREATE TABLE/column definitions, ORM mappings and emitted SQL, not naming style alone. Reproduce the failing generated query with its exact quoting; check whether the ORM consistently quotes the intended mixed-case objects.",
  "exceptions": "Mixed-case identifiers are valid and safe when all consumers quote them reliably. Do not rename an otherwise working production schema merely for style consistency.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Correct ORM mappings and explicitly quote identifiers consistently, or for new schema use predictable lowercase names. For established schemas, plan a compatible rename/migration or views with dependency validation and test all query generators."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md","skills/supabase-postgres-best-practices/references/schema-lowercase-identifiers.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
