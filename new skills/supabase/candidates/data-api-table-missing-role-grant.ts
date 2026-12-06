import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "data-api-table-missing-role-grant",
  "name": "Intended Supabase Data API Table Has No Role Grant",
  "summary": "A table intended for Data API clients remains inaccessible because its exposed-schema settings or role grants do not allow the required operations.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "database",
    "api"
  ],
  "architectureStyles": [],
  "languages": [
    "sql"
  ],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "supabase"
  ],
  "agentEnvironments": [],
  "problem": "A table was added through SQL or a migration and is expected to serve anon/authenticated Data API clients, but its schema/table grants or exposure settings do not permit access. Row-level policies cannot make a table reachable if the role lacks table privileges.",
  "consequences": "Clients receive permission errors or find a missing API resource even though corresponding RLS rules were created, leaving a feature unusable.",
  "detection": "Verify the project Data API exposed schemas, PostgreSQL schema USAGE/table GRANTs, RLS enabled state and actual REST request as intended roles. Contrast with a service-role request without using service-role success to infer client permission.",
  "exceptions": "Internal-only tables, server-only features or intentionally unexposed schemas should not receive public Data API grants. A deny-by-default setup is not itself a bug.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "If API exposure is intended, grant the minimal operations to appropriate roles and define RLS policies for rows; test anon/authenticated happy and forbidden paths. If the table is private, redirect usage through server-side access instead of granting public access."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
