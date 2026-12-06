import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "management-token-unnecessarily-broad",
  "name": "Service API Credentials Have Permissions Beyond Workload Needs",
  "summary": "A service, agent or integration holds account-wide or broad service API credentials even though narrower, enforceable scopes could serve its actual operations.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "ci-cd",
    "tooling",
    "mcp",
    "infrastructure",
    "backend",
    "api"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "supabase",
    "stripe"
  ],
  "agentEnvironments": [],
  "problem": "A CI job, script or agent integration holds a classic account-wide Supabase personal access token for operations that need only a narrow project or organization scope. Compromise of the runner or agent context then grants unrelated project access. Stripe applications may similarly share an unrestricted sk_ key with a narrowly focused webhook processor, analytics job or partner even when an rk_ restricted key can cover its API calls.",
  "consequences": "A leaked automation credential can expose or alter resources outside the intended task, expanding incident impact and complicating revocation.",
  "detection": "Inspect CI secret configuration and management API/MCP/CLI authentication flows without revealing token values. Identify the token's actual scope and required endpoints, whether stored CLI login credentials are used, and any distinct database-password privileges. For Stripe keys, compare configured permissions and IP restrictions against observed request endpoints in code and Stripe request logs. Distinguish genuinely required administrative access from unnecessarily reusable broad credentials.",
  "exceptions": "A human's interactive administrative session may legitimately need broad access. When scoped permissions do not support a necessary operation, document the limitation and use additional runner isolation rather than declaring a narrower token possible.",
  "supportingPublications": [
    "supabase-agent-skill-core",
    "stripe-skill-stripe-best-practices"
  ],
  "reporter": null,
  "recommendations": "Issue a scoped PAT restricted to the necessary organizations, projects and operations; inject it only into the intended job, rotate the old token and verify the intended tools work and forbidden scopes fail. Treat database credentials separately because PAT scope cannot constrain a direct database-password connection. Isolate per-workload restricted credentials, test permitted and forbidden endpoints, and retire broader keys when the supported operations permit."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
