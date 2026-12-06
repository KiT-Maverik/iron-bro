import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "rls-update-row-invisible-to-user",
  "name": "RLS-Protected Update Silently Matches No Visible Rows",
  "summary": "An intended RLS-protected UPDATE affects no rows because the caller cannot SELECT the otherwise writable target record.",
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
  "problem": "A Supabase client attempts to update a row that it should own, but a required or relevant SELECT policy does not make the row visible to the caller. Even when an UPDATE policy would permit a write, the operation can affect zero rows rather than raising an obvious permission error.",
  "consequences": "An expected state change silently fails, a client may show a misleading success state, and retries may duplicate surrounding work if code assumes the database row changed.",
  "detection": "Inspect effective SELECT and UPDATE policies and table grants for the exact client role. Reproduce with a test JWT against a row known to exist; capture affected-row count or UPDATE ... RETURNING results, then compare with an authorized administration role and a second user's row. Check whether optimistic concurrency or a legitimately absent row explains zero matches.",
  "exceptions": "Zero-row UPDATE is expected for nonexistent records, legitimate version conflicts or rows the caller should not modify. Do not grant broad SELECT simply to suppress a denial.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "Give the intended caller the minimum SELECT visibility needed for the protected update while retaining correct ownership predicates for SELECT and UPDATE. Alternatively, route the operation through a narrowly authorized backend function. Verify a valid update changes one row and other users' rows stay inaccessible."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
