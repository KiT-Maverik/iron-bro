import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "management-token-unnecessarily-broad",
  "name": "Supabase Automation Uses an Overprivileged Management Token",
  "summary": "Supabase automation holds an account-wide management token even though its tasks need access only to specific projects and operations.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "tooling",
    "mcp",
    "infrastructure"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "supabase"
  ],
  "agentEnvironments": [],
  "problem": "A CI job, script or agent integration holds a classic account-wide Supabase personal access token for operations that need only a narrow project or organization scope. Compromise of the runner or agent context then grants unrelated project access.",
  "consequences": "A leaked automation credential can expose or alter resources outside the intended task, expanding incident impact and complicating revocation.",
  "detection": "Inspect CI secret configuration and management API/MCP/CLI authentication flows without revealing token values. Identify the token's actual scope and required endpoints, whether stored CLI login credentials are used, and any distinct database-password privileges.",
  "exceptions": "A human's interactive administrative session may legitimately need broad access. When scoped permissions do not support a necessary operation, document the limitation and use additional runner isolation rather than declaring a narrower token possible.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "Issue a scoped PAT restricted to the necessary organizations, projects and operations; inject it only into the intended job, rotate the old token and verify the intended tools work and forbidden scopes fail. Treat database credentials separately because PAT scope cannot constrain a direct database-password connection."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
