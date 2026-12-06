import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "absolute-instants-stored-as-local-timestamps",
  "name": "Absolute Instants Stored as Timezone-Free Timestamps",
  "summary": "A database stores globally comparable event times as timezone-free timestamps while clients operate in multiple time zones, making the same value ambiguous across boundaries.",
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
  "problem": "An application treats a PostgreSQL timestamp without time zone value as an absolute instant (for example a payment time, audit event or expiry) but passes it between servers, devices or users with different timezone assumptions. The column retains a wall-clock value without an offset, so serializers and readers may interpret it as different instants. The issue depends on how timestamps are created and converted, not on the column type alone.",
  "consequences": "Records can appear in the wrong chronological order, expire early or late, miss scheduled processing windows or display shifted event times, especially around daylight-saving transitions and timezone changes.",
  "detection": "Find columns representing absolute event times and inspect type definitions, connection/session TimeZone, driver serialization and all conversions at API boundaries. Construct two clients with different timezone settings and round-trip a known UTC instant across a DST boundary; verify the stored value resolves to the same instant and that historical records have unambiguous provenance.",
  "exceptions": "timestamp without time zone is correct for local wall-clock values such as a store opening time or a recurring 9:00 appointment, when the local-zone interpretation is deliberately separate. Consistently UTC-encoded naive timestamps may work within a tightly controlled legacy system; migrate only when ambiguity is demonstrated or boundaries require stronger guarantees.",
  "supportingPublications": [
    "supabase-agent-skill-postgres-best-practices"
  ],
  "reporter": null,
  "recommendations": "Use timestamptz for absolute instants with explicitly documented UTC/offset boundaries and time-zone-aware client serialization; retain local timezone identifiers separately for recurring wall-clock business schedules. Migrate only after establishing the timezone originally intended for old values, and test historical samples, DST boundaries and ordering across clients."
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'supabase/agent-skills',
  commit: 'c9be0e931b7930f7d02126d04774d904c381e7d7',
  sourcePaths: ["skills/supabase-postgres-best-practices/SKILL.md", "skills/supabase-postgres-best-practices/references/schema-data-types.md"],
  status: 'integration-reviewed',
} as const;

export default candidate;
