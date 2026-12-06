import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "storage-overwrite-policy-missing-required-permissions",
  "name": "Supabase Storage Upsert Has Incomplete Object Policies",
  "summary": "Supabase Storage overwrite requests fail because object policies permit new uploads but not the read and update access required for upsert.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "backend",
    "api",
    "database"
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
  "problem": "An application uses Storage upsert or replacement on an existing object, but storage.objects policies authorize only INSERT, not the SELECT and UPDATE operations needed for that workflow. New uploads work while replacement fails under the ordinary user role.",
  "consequences": "Avatar changes, document revisions and retries can fail for existing paths, producing stale user-facing files or inconsistent upload state.",
  "detection": "Find actual upload calls with upsert enabled and inspect their authenticated object paths, bucket rules, and storage.objects SELECT/INSERT/UPDATE policies. With a test user, try a first upload and an overwrite at an owned key, plus an overwrite of another user's key.",
  "exceptions": "Append-only buckets and uploads that always create new paths do not need overwrite privileges. A service-only upload using separate trusted access checks may use different policies.",
  "supportingPublications": [
    "supabase-agent-skill-core"
  ],
  "reporter": null,
  "recommendations": "Authorize INSERT, SELECT and UPDATE for the intended scoped path/owner while keeping cross-user reads and overwrites denied; validate bucket policy details. If overwriting is not a product requirement, use unique object keys with upsert disabled instead."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ['skills/supabase/SKILL.md'],
  status: 'integration-reviewed',
} as const;

export default candidate;
