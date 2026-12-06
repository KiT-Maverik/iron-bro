import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "update-policy-permits-row-owner-reassignment",
  "name": "RLS Update Rules Allow Unauthorized Row Ownership Changes",
  "summary": "An RLS UPDATE policy lets a caller change a row's owner or tenant identifier to an unauthorized value despite restrictions on the original row.",
  "source": "ai",
  "category": "SEC",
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
  "problem": "The effective UPDATE policies let a caller select a row they own but also write a new owner or tenant identifier that they are not entitled to assign. Distinguish the old-row USING check from the new-row WITH CHECK semantics and multiple permissive policies; omission of a separate WITH CHECK is not alone evidence because PostgreSQL can reuse USING.",
  "consequences": "A client may transfer records across tenants, corrupt ownership or plant data into another user's namespace, sometimes enabling later unauthorized operations.",
  "detection": "Read all UPDATE, ALL and relevant SELECT policies and role grants. As two principals attempt to update the owner/tenant key to an unrelated identity; inspect whether the operation succeeds and whether immutable ownership is otherwise enforced through columns/triggers.",
  "exceptions": "Explicitly authorized transfers are valid. When USING is implicitly also applied as WITH CHECK and no alternative policy weakens it, lack of a written WITH CHECK clause is not a finding.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "Make post-update policy conditions match the intended target tenancy and restrict changes to ownership fields through privileges or trusted workflows. Add test cases for authorized updates, forbidden owner reassignment and intended administrative transfers."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
